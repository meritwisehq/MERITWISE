import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  notification_id: z.string().uuid(),
  notification_version: z.number().int().min(1).default(1),
  dismissed: z.boolean().optional().default(false),
});

/**
 * Persists authenticated learner read/dismiss state synced across devices.
 * Anonymous guests track read state in scoped localStorage.
 */
export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return apiSuccess({ synced: false });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return apiSuccess({ synced: false });
    }

    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid read receipt.", 400);
    }

    const nowIso = new Date().toISOString();
    const { error } = await supabase.from("edge_notification_reads").upsert(
      {
        notification_id: parsed.data.notification_id,
        notification_version: parsed.data.notification_version,
        user_id: user.id,
        read_at: nowIso,
        dismissed_at: parsed.data.dismissed ? nowIso : null,
      },
      { onConflict: "notification_id,notification_version,user_id" }
    );

    if (error) {
      throw new AppError("INTERNAL_ERROR", "Could not persist read state.", 500);
    }

    return apiSuccess({ synced: true });
  } catch (err) {
    return apiError(err);
  }
}
