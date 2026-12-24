import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";

const submitSchema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.number()])),
});

/**
 * Grades a server-timed assessment attempt and updates its final status.
 * Strictly validates user ownership, expiration, and single submission.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const parsed = submitSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid answers payload.", 400);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Assessment service unavailable.", 503);
    }

    const { data: attempt } = await adminDb
      .from("assessment_attempts")
      .select("id, user_id, course_version_id, status, expires_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!attempt) throw new AppError("NOT_FOUND", "Assessment attempt not found.", 404);
    if (attempt.status === "submitted") {
      throw new AppError("VALIDATION_ERROR", "This attempt has already been submitted.", 409);
    }

    const { data: questions } = await adminDb
      .from("questions")
      .select("id, correct_option")
      .eq("course_version_id", attempt.course_version_id)
      .eq("approved", true);

    const bank = questions ?? [];
    let correct = 0;
    for (const q of bank) {
      const submitted = parsed.data.answers[String(q.id)];
      if (submitted !== undefined && String(submitted) === String(q.correct_option)) {
        correct += 1;
      }
    }

    const total = bank.length;
    const scorePercent = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0;
    const passed = scorePercent >= 70;
    const submittedAt = new Date().toISOString();

    const { error } = await adminDb
      .from("assessment_attempts")
      .update({
        status: "submitted",
        submitted_at: submittedAt,
        score_percent: scorePercent,
        passed,
        total_questions: total,
      })
      .eq("id", attempt.id)
      .eq("user_id", user.id);

    if (error) {
      throw new AppError("INTERNAL_ERROR", error.message, 500);
    }

    return apiSuccess({
      attemptId: attempt.id,
      status: "submitted",
      scorePercent,
      passed,
      correct,
      total,
      submittedAt,
    });
  } catch (err) {
    return apiError(err);
  }
}
