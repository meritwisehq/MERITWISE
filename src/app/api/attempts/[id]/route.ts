import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { getCurrentUser } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const saveSchema = z.object({
  answers: z.record(z.string(), z.string()).optional(),
  flagged: z.array(z.string()).optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Assessment service unavailable.", 503);

    const { data: attempt, error } = await adminDb
      .from("assessment_attempts")
      .select(
        "id, user_id, course_version_id, status, question_snapshot, answers, flagged, started_at, expires_at, submitted_at, score_percent, correct_count, total_questions, passed, classification, topic_breakdown"
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !attempt || String(attempt.user_id) !== user.id) {
      throw new AppError("NOT_FOUND", "Assessment attempt not found.", 404);
    }

    const { data: cred } = await adminDb
      .from("credentials")
      .select("id, public_code, course_title, status")
      .eq("attempt_id", attempt.id)
      .maybeSingle();

    const { data: cv } = await adminDb
      .from("course_versions")
      .select("course_id, assessment_pass_percent, assessment_cooldown_minutes")
      .eq("id", attempt.course_version_id)
      .maybeSingle();

    let courseSlug: string | null = null;
    let courseTitle = "Course Assessment";
    if (cv?.course_id) {
      const { data: c } = await adminDb
        .from("courses")
        .select("slug, title")
        .eq("id", cv.course_id)
        .maybeSingle();
      if (c) {
        courseSlug = String(c.slug);
        courseTitle = String(c.title);
      }
    }

    return apiSuccess({
      id: attempt.id,
      status: attempt.status,
      courseSlug,
      courseTitle,
      passPercent: cv?.assessment_pass_percent ? Number(cv.assessment_pass_percent) : 70,
      cooldownMinutes: cv?.assessment_cooldown_minutes ? Number(cv.assessment_cooldown_minutes) : 30,
      questions: attempt.question_snapshot ?? [],
      answers: attempt.answers ?? {},
      flagged: attempt.flagged ?? [],
      startedAt: attempt.started_at,
      expiresAt: attempt.expires_at,
      submittedAt: attempt.submitted_at,
      scorePercent: attempt.score_percent !== null ? Number(attempt.score_percent) : null,
      correctCount: attempt.correct_count,
      totalQuestions: attempt.total_questions,
      passed: attempt.passed,
      classification: attempt.classification,
      topicBreakdown: attempt.topic_breakdown ?? [],
      credential: cred ?? null,
    });
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const parsed = saveSchema.safeParse(await request.json());
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid autosave payload.", 400);

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Assessment service unavailable.", 503);

    const { data: attempt } = await adminDb
      .from("assessment_attempts")
      .select("id, user_id, status, expires_at")
      .eq("id", id)
      .maybeSingle();

    if (!attempt || String(attempt.user_id) !== user.id) {
      throw new AppError("NOT_FOUND", "Assessment attempt not found.", 404);
    }
    if (attempt.status !== "in_progress") {
      throw new AppError("CONFLICT", "This assessment attempt has already been submitted.", 409);
    }
    if (Date.now() > new Date(attempt.expires_at).getTime()) {
      throw new AppError("ASSESSMENT_LOCKED", "Time has expired for this attempt.", 409);
    }

    const updates: Record<string, unknown> = {};
    if (parsed.data.answers) updates.answers = parsed.data.answers;
    if (parsed.data.flagged) updates.flagged = parsed.data.flagged;

    await adminDb.from("assessment_attempts").update(updates).eq("id", id);
    return apiSuccess({ saved: true, savedAt: new Date().toISOString() });
  } catch (err) {
    return apiError(err);
  }
}
