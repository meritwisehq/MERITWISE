import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { toISTDayKey } from "@/lib/format";

const completeSchema = z.object({
  courseSlug: z.string().min(1).max(160),
});

/**
 * Authoritatively records lesson completion in public.lesson_progress, updates
 * enrollments.last_lesson_id / last_activity_at, and increments today's IST
 * daily_activity counter on first completion only.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: requestedLessonId } = await context.params;
    const rawBody = await request.json().catch(() => ({}));
    const parsed = completeSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Missing or invalid courseSlug.", 400);
    }

    const course = await getCourseBySlug(parsed.data.courseSlug);
    if (!course) {
      throw new AppError("NOT_FOUND", "Course not found.", 404);
    }

    const access = await verifyCourseAccess(course.id);
    if (!access.allowed || !access.userId) {
      throw new AppError(
        access.reason === "unauthenticated" ? "UNAUTHORIZED" : "FORBIDDEN",
        "Sign in with an active enrollment to record permanent lesson completion.",
        access.reason === "unauthenticated" ? 401 : 403
      );
    }

    // Confirm the lesson actually belongs to this course
    const lesson = course.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.id === requestedLessonId || l.externalId === requestedLessonId);
    if (!lesson) {
      throw new AppError("NOT_FOUND", "Lesson does not belong to this course.", 404);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      return apiSuccess({
        lessonId: lesson.id,
        completed: true,
        persisted: false,
        completedAt: new Date().toISOString(),
        reason: "admin_client_unconfigured",
      });
    }

    const { data: enrollment, error: enrErr } = await adminDb
      .from("enrollments")
      .select("id")
      .eq("user_id", access.userId)
      .eq("course_id", course.id)
      .eq("access_status", "active")
      .order("last_activity_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (enrErr) {
      throw new AppError("INTERNAL_ERROR", enrErr.message, 500);
    }

    const nowIso = new Date().toISOString();

    if (!enrollment) {
      // Staff preview without a paid enrollment — do not fabricate an enrollment row
      return apiSuccess({
        lessonId: lesson.id,
        completed: true,
        persisted: false,
        completedAt: nowIso,
      });
    }

    const { data: existing, error: readErr } = await adminDb
      .from("lesson_progress")
      .select("completed_at")
      .eq("enrollment_id", enrollment.id)
      .eq("lesson_id", lesson.id)
      .maybeSingle();

    if (readErr) {
      throw new AppError("INTERNAL_ERROR", readErr.message, 500);
    }

    const alreadyCompleted = Boolean(existing?.completed_at);
    const completedAt = existing?.completed_at ?? nowIso;

    const { error: upsertErr } = await adminDb.from("lesson_progress").upsert(
      {
        enrollment_id: enrollment.id,
        user_id: access.userId,
        lesson_id: lesson.id,
        coverage_fraction: 1,
        completed_at: completedAt,
        last_session_at: nowIso,
      },
      { onConflict: "enrollment_id,lesson_id" }
    );

    if (upsertErr) {
      throw new AppError("INTERNAL_ERROR", upsertErr.message, 500);
    }

    await adminDb
      .from("enrollments")
      .update({
        last_lesson_id: lesson.id,
        last_activity_at: nowIso,
      })
      .eq("id", enrollment.id);

    // Only increment daily_activity on the learner's first completion of this lesson
    if (!alreadyCompleted) {
      const dayKey = toISTDayKey(new Date());
      const { data: dayRow } = await adminDb
        .from("daily_activity")
        .select("lessons_completed, courses_accessed")
        .eq("user_id", access.userId)
        .eq("activity_day_ist", dayKey)
        .maybeSingle();

      const nextCourses = Array.from(
        new Set([
          ...(Array.isArray(dayRow?.courses_accessed)
            ? dayRow.courses_accessed.map(String)
            : []),
          course.title,
        ])
      );

      await adminDb.from("daily_activity").upsert(
        {
          user_id: access.userId,
          activity_day_ist: dayKey,
          lessons_completed: Number(dayRow?.lessons_completed ?? 0) + 1,
          courses_accessed: nextCourses,
        },
        { onConflict: "user_id,activity_day_ist" }
      );
    }

    return apiSuccess({
      lessonId: lesson.id,
      completed: true,
      persisted: true,
      alreadyCompleted,
      completedAt,
    });
  } catch (err) {
    return apiError(err);
  }
}
