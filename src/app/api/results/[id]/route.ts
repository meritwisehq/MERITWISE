import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { classifyScore } from "@/lib/domain/assessments";

/**
 * GET /api/results/[id]
 * Returns graded results for a submitted attempt owned by the signed-in learner.
 * Never exposes question answer keys or private scoring notes.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);
    }

    const { data: attempt } = await supabase
      .from("assessment_attempts")
      .select(
        "id, course_version_id, status, started_at, expires_at, submitted_at, total_questions, score_percent, passed"
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!attempt) throw new AppError("NOT_FOUND", "Assessment result not found.", 404);
    if (attempt.status === "active") {
      throw new AppError("CONFLICT", "This attempt has not been submitted yet.", 409);
    }

    let course: { id: string; slug: string; title: string; passPercent: number; cooldownMinutes: number } | null = null;
    if (attempt.course_version_id) {
      const { data: cv } = await supabase
        .from("course_versions")
        .select("course_id, assessment_pass_percent")
        .eq("id", attempt.course_version_id)
        .maybeSingle();

      if (cv?.course_id) {
        const { data: courseRow } = await supabase
          .from("courses")
          .select("id, slug, title")
          .eq("id", cv.course_id)
          .maybeSingle();
        if (courseRow) {
          course = {
            id: String(courseRow.id),
            slug: String(courseRow.slug),
            title: String(courseRow.title),
            passPercent: Number(cv.assessment_pass_percent ?? 70),
            cooldownMinutes: 30,
          };
        }
      }
    }

    const scorePercent = attempt.score_percent !== null ? Number(attempt.score_percent) : 0;
    const passPercent = course?.passPercent ?? 70;
    const band = attempt.passed ? classifyScore(scorePercent, passPercent) : null;

    const cooldownMinutes = course?.cooldownMinutes ?? 30;
    const nextEligibleAt =
      !attempt.passed && attempt.submitted_at
        ? new Date(new Date(attempt.submitted_at).getTime() + cooldownMinutes * 60_000).toISOString()
        : null;

    return apiSuccess({
      attempt: {
        id: attempt.id,
        status: attempt.status,
        startedAt: attempt.started_at,
        submittedAt: attempt.submitted_at,
        totalQuestions: attempt.total_questions,
        scorePercent,
        passed: Boolean(attempt.passed),
        classification: band,
        passPercent,
        nextEligibleAt,
      },
      course,
    });
  } catch (err) {
    return apiError(err);
  }
}
