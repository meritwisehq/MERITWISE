import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";

const answersSchema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.number()])),
});

/**
 * PUT /api/attempts/[id]/answers
 * Debounced autosave for in-progress assessment answers.
 * Enforces owner check and strict server deadline — never accepts late answers.
 */
export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const parsed = answersSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid answers payload.", 400);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Assessment service unavailable.", 503);
    }

    const { data: attempt } = await adminDb
      .from("assessment_attempts")
      .select("id, user_id, status, expires_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!attempt) throw new AppError("NOT_FOUND", "Assessment attempt not found.", 404);
    if (attempt.status !== "active") {
      throw new AppError("CONFLICT", "This assessment attempt is already finalized.", 409);
    }

    const serverNow = new Date();
    if (attempt.expires_at && serverNow.getTime() > new Date(attempt.expires_at).getTime()) {
      throw new AppError("ASSESSMENT_LOCKED", "The assessment timer has expired.", 409);
    }

    const savedAt = serverNow.toISOString();
    const answerCount = Object.keys(parsed.data.answers).length;

    const { error: updateError } = await adminDb
      .from("assessment_attempts")
      .update({ answers: parsed.data.answers })
      .eq("id", attempt.id)
      .eq("user_id", user.id);

    if (updateError) {
      throw new AppError("INTERNAL_ERROR", updateError.message, 500);
    }

    return apiSuccess({
      attemptId: attempt.id,
      savedCount: answerCount,
      savedAt,
      serverTime: savedAt,
      expiresAt: attempt.expires_at,
    });
  } catch (err) {
    return apiError(err);
  }
}
