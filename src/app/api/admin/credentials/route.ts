import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const CREDENTIAL_ROLES = ["super_admin", "admin", "credential_manager"] as const;

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["issued", "revoked", "superseded"]),
  revokedReason: z.string().trim().max(300).optional(),
});

/**
 * GET /api/admin/credentials?q=...&status=...
 * Live credential registry backed by public.credentials.
 */
export async function GET(request: Request) {
  try {
    await requireStaffSession(CREDENTIAL_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database service key unavailable.", 503);
    }

    const url = new URL(request.url);
    const rawQ = (url.searchParams.get("q") ?? "").trim().replace(/[,%()]/g, "");
    const statusFilter = url.searchParams.get("status");

    let query = adminDb
      .from("credentials")
      .select(
        "id, public_code, user_id, recipient_name, course_title, classification, status, show_name_publicly, issued_at, revoked_reason, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (statusFilter && ["preparing", "issued", "superseded", "revoked"].includes(statusFilter)) {
      query = query.eq("status", statusFilter);
    }

    if (rawQ) {
      query = query.or(
        `public_code.ilike.%${rawQ}%,recipient_name.ilike.%${rawQ}%,course_title.ilike.%${rawQ}%`
      );
    }

    const { data, error } = await query;
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    return apiSuccess({ credentials: data ?? [] });
  } catch (err) {
    return apiError(err);
  }
}

/**
 * PATCH /api/admin/credentials
 * Revokes, supersedes, or restores an issued credential with full audit logging.
 */
export async function PATCH(request: Request) {
  try {
    const { supabase } = await requireStaffSession(CREDENTIAL_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database service key unavailable.", 503);
    }

    const parsed = patchSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Valid credential id and status are required.", 400);
    }

    const updatePayload: Record<string, unknown> = {
      status: parsed.data.status,
      revoked_reason: parsed.data.status === "revoked" ? parsed.data.revokedReason ?? "Revoked by administrator" : null,
    };

    const { data: credential, error } = await adminDb
      .from("credentials")
      .update(updatePayload)
      .eq("id", parsed.data.id)
      .select("id, public_code, status, revoked_reason")
      .single();

    if (error || !credential) {
      throw new AppError("INTERNAL_ERROR", error?.message ?? "Failed to update credential.", 500);
    }

    await logStaffAudit(supabase, "credential.status_update", "credentials", parsed.data.id, {
      publicCode: credential.public_code,
      status: parsed.data.status,
      revokedReason: parsed.data.revokedReason ?? null,
    });

    return apiSuccess({ credential });
  } catch (err) {
    return apiError(err);
  }
}
