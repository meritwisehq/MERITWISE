import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const SETTINGS_ADMIN_ROLES = ["super_admin", "admin"] as const;

const DEFAULT_MAINTENANCE_MESSAGE =
  "Scheduled maintenance is underway. Existing enrollments and earned certificates remain available.";

const patchSchema = z.object({
  pauseNewSales: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().trim().min(1).max(280).optional(),
});

export interface PlatformFlags {
  pauseNewSales: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export async function readPlatformFlags(): Promise<PlatformFlags> {
  const defaults: PlatformFlags = {
    pauseNewSales: false,
    maintenanceMode: false,
    maintenanceMessage: DEFAULT_MAINTENANCE_MESSAGE,
  };
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return defaults;
    const { data } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["pause_new_sales", "maintenance_mode"]);

    for (const row of data ?? []) {
      if (row.key === "pause_new_sales") {
        defaults.pauseNewSales = row.value === true;
      } else if (row.key === "maintenance_mode" && row.value && typeof row.value === "object") {
        const v = row.value as { enabled?: unknown; message?: unknown };
        defaults.maintenanceMode = v.enabled === true;
        if (typeof v.message === "string" && v.message.trim()) {
          defaults.maintenanceMessage = v.message.trim();
        }
      }
    }
  } catch {
    // Fail open to safe defaults if DB temporarily unavailable
  }
  return defaults;
}

/**
 * GET /api/admin/settings
 * Returns live operational flags from public.site_settings.
 */
export async function GET() {
  try {
    await requireStaffSession(SETTINGS_ADMIN_ROLES);
    const flags = await readPlatformFlags();
    return apiSuccess(flags);
  } catch (err) {
    return apiError(err);
  }
}

/**
 * PATCH /api/admin/settings
 * Persists operational circuit breakers (pause_new_sales, maintenance_mode) in Supabase.
 */
export async function PATCH(request: Request) {
  try {
    const { userId, supabase } = await requireStaffSession(SETTINGS_ADMIN_ROLES);
    const parsed = patchSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid settings payload.", 400);
    }

    const current = await readPlatformFlags();
    const nowIso = new Date().toISOString();

    if (typeof parsed.data.pauseNewSales === "boolean") {
      const { error } = await supabase.from("site_settings").upsert(
        {
          key: "pause_new_sales",
          value: parsed.data.pauseNewSales,
          is_public: true,
          updated_by: userId,
          updated_at: nowIso,
        },
        { onConflict: "key" }
      );
      if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    }

    if (
      typeof parsed.data.maintenanceMode === "boolean" ||
      typeof parsed.data.maintenanceMessage === "string"
    ) {
      const nextMaintenance = {
        enabled: parsed.data.maintenanceMode ?? current.maintenanceMode,
        message: parsed.data.maintenanceMessage ?? current.maintenanceMessage,
      };
      const { error } = await supabase.from("site_settings").upsert(
        {
          key: "maintenance_mode",
          value: nextMaintenance,
          is_public: true,
          updated_by: userId,
          updated_at: nowIso,
        },
        { onConflict: "key" }
      );
      if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    }

    await logStaffAudit(supabase, "settings.update", "site_settings", "platform_flags", {
      ...parsed.data,
    });

    const updated = await readPlatformFlags();
    return apiSuccess(updated);
  } catch (err) {
    return apiError(err);
  }
}
