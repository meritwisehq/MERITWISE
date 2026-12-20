import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const startSchema = z.object({
  courseSlug: z.string().min(2).max(160),
});

/**
 * Starts (or resumes) a server-timed assessment attempt.
 * Option B: Included in the original course purchase — zero extra payment required.
 * Enforces: active paid enrollment + completed mandatory lessons + explicit completion.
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

    // Verify course completion before granting assessment start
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
        "Complete all mandatory lessons and mark the course complete before starting the assessment.",
        403
      );
    }

    // Check active attempt or cooldown window
    const { data: existing } = await adminDb
      .from("assessment_attempts")
      .select("id, status, expires_at, submitted_at")
      .eq("user_id", access.userId)
      .eq("course_version_id", enrollment.course_version_id)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing && existing.status === "in_progress") {
      return apiSuccess({ resumed: true, attemptId: existing.id, expiresAt: existing.expires_at });
    }

    const cooldownMinutes = course.assessment.cooldownMinutes ?? 30;
    if (existing && existing.submitted_at) {
      const nextAllowed = new Date(existing.submitted_at).getTime() + cooldownMinutes * 60_000;
      if (Date.now() < nextAllowed) {
        throw new AppError(
          "ASSESSMENT_LOCKED",
          `Free reassessment unlocks after the ${cooldownMinutes}-minute cooldown period.`,
          403
        );
      }
    }

    // Ensure an approved question bank exists for this course version
    const { count: questionCount } = await adminDb
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("course_version_id", enrollment.course_version_id)
      .eq("approved", true);

    if (!questionCount || questionCount === 0) {
      throw new AppError(
        "ASSESSMENT_LOCKED",
        "The final assessment question bank for this course is being prepared. Your certificate will unlock as soon as you pass it — no extra payment required.",
        409
      );
    }

    const durationMinutes = course.assessment.durationMinutes ?? 30;
    const expiresAt = new Date(Date.now() + durationMinutes * 60_000).toISOString();

    const { data: attempt, error } = await adminDb
      .from("assessment_attempts")
      .insert({
        user_id: access.userId,
        course_version_id: enrollment.course_version_id,
        status: "in_progress",
        expires_at: expiresAt,
        total_questions: questionCount,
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
