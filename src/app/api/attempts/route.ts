import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { buildAttemptSnapshot, type PrivateQuestion } from "@/lib/domain/assessments";

const startSchema = z.object({
  courseSlug: z.string().min(2).max(160),
});

/**
 * Starts (or resumes) a server-timed assessment attempt with a randomized,
 * balanced, answer-stripped question snapshot.
 * Option B: Included in the original course purchase — zero extra payment required.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = startSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Course slug is required.", 400);
    }

    const course = await getCourseBySlug(parsed.data.courseSlug);
    if (!course) throw new AppError("NOT_FOUND", "Course not found.", 404);

    const access = await verifyCourseAccess(course.id);
    if (!access.allowed || !access.userId) {
      throw new AppError(
        access.reason === "unauthenticated" ? "UNAUTHORIZED" : "FORBIDDEN",
        "An active paid course enrollment is required to attempt this assessment.",
        access.reason === "unauthenticated" ? 401 : 403
      );
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Assessment service is temporarily unavailable.",
        503
      );
    }

    const { data: enrollment } = await adminDb
      .from("enrollments")
      .select("id, course_version_id, completed_at")
      .eq("user_id", access.userId)
      .eq("course_id", course.id)
      .eq("access_status", "active")
      .maybeSingle();

    if (!enrollment || !enrollment.completed_at) {
      throw new AppError(
        "ASSESSMENT_LOCKED",
        "Complete all mandatory lessons and click Complete course before starting the assessment.",
        403
      );
    }

    const { data: existing } = await adminDb
      .from("assessment_attempts")
      .select("id, status, expires_at, submitted_at, passed")
      .eq("user_id", access.userId)
      .eq("course_version_id", enrollment.course_version_id)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing && existing.status === "in_progress" && new Date(existing.expires_at).getTime() > Date.now()) {
      return apiSuccess({ resumed: true, attemptId: existing.id, expiresAt: existing.expires_at });
    }

    const cooldownMinutes = course.assessment.cooldownMinutes ?? 30;
    if (existing && existing.submitted_at && existing.passed !== true) {
      const nextAllowed = new Date(existing.submitted_at).getTime() + cooldownMinutes * 60_000;
      if (Date.now() < nextAllowed) {
        const minsLeft = Math.ceil((nextAllowed - Date.now()) / 60_000);
        throw new AppError(
          "ASSESSMENT_LOCKED",
          `Free reassessment unlocks in ${minsLeft} minute${minsLeft === 1 ? "" : "s"}. Use this time to review missed topics.`,
          403
        );
      }
    }

    // Load approved questions (never leak answer keys — question_keys stays server-only!)
    const { data: rawQuestions } = await adminDb
      .from("questions")
      .select("id, topic, difficulty, lesson_id, prompt, choices, approved")
      .eq("course_version_id", enrollment.course_version_id)
      .eq("approved", true);

    const bank: PrivateQuestion[] = (rawQuestions ?? []).map((q) => ({
      id: String(q.id),
      topic: String(q.topic),
      difficulty: (q.difficulty as PrivateQuestion["difficulty"]) ?? "intermediate",
      lessonId: q.lesson_id ? String(q.lesson_id) : null,
      prompt: String(q.prompt),
      choices: Array.isArray(q.choices)
        ? (q.choices as Array<{ id: string; text: string }>)
        : [],
      correctId: "", // Intentionally blank — only loaded inside server /submit
      explanation: "",
      approved: Boolean(q.approved),
    }));

    if (bank.length === 0) {
      throw new AppError(
        "ASSESSMENT_LOCKED",
        "The final assessment question bank for this course is being finalized. No extra payment is needed.",
        409
      );
    }

    const targetCount = Math.min(bank.length, course.assessment.questions ?? 25);
    const sampled = buildAttemptSnapshot(bank, targetCount);
    if (!sampled.ok) {
      throw new AppError("ASSESSMENT_LOCKED", sampled.error, 409);
    }

    const durationMinutes = course.assessment.durationMinutes ?? 30;
    const expiresAt = new Date(Date.now() + durationMinutes * 60_000).toISOString();

    const { data: attempt, error } = await adminDb
      .from("assessment_attempts")
      .insert({
        user_id: access.userId,
        course_version_id: enrollment.course_version_id,
        status: "in_progress",
        question_snapshot: sampled.snapshot,
        answers: {},
        flagged: [],
        expires_at: expiresAt,
        total_questions: sampled.snapshot.length,
      })
      .select("id, expires_at")
      .single();

    if (error || !attempt) {
      throw new AppError("INTERNAL_ERROR", error?.message ?? "Could not start assessment attempt.", 500);
    }

    return apiSuccess({ resumed: false, attemptId: attempt.id, expiresAt: attempt.expires_at }, 201);
  } catch (err) {
    return apiError(err);
  }
}
