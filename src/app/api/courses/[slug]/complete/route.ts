import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toISTDayKey } from "@/lib/format";

/**
 * Records explicit course completion on the authenticated student's enrollment row
 * and updates today's IST daily_activity entry.
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const course = await getCourseBySlug(slug);
    if (!course) throw new AppError("NOT_FOUND", "Course not found.", 404);

    const access = await verifyCourseAccess(course.id);
    if (!access.allowed || !access.userId) {
      throw new AppError(
        access.reason === "unauthenticated" ? "UNAUTHORIZED" : "FORBIDDEN",
        "An active enrollment is required to complete this course.",
        access.reason === "unauthenticated" ? 401 : 403
      );
    }

    const db = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (!db) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);
    }

    const nowIso = new Date().toISOString();
    const { data: enrollment, error } = await db
      .from("enrollments")
      .select("id, completed_at")
      .eq("user_id", access.userId)
      .eq("course_id", course.id)
      .eq("access_status", "active")
      .maybeSingle();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    if (!enrollment) {
      // Staff preview without a paid enrollment returns cleanly without fabricating one
      return apiSuccess({
        courseSlug: slug,
        completed: true,
        persisted: false,
        completedAt: nowIso,
      });
    }

    if (!enrollment.completed_at) {
      const { error: updErr } = await db
        .from("enrollments")
        .update({ completed_at: nowIso, last_activity_at: nowIso })
        .eq("id", enrollment.id);

      if (updErr) throw new AppError("INTERNAL_ERROR", updErr.message, 500);

      // Update IST daily_activity when service role key is available
      const adminDb = createAdminSupabaseClient();
      if (adminDb) {
        const dayKey = toISTDayKey(new Date());
        const { data: existing } = await adminDb
          .from("daily_activity")
          .select("lessons_completed, courses_accessed")
          .eq("user_id", access.userId)
          .eq("activity_day_ist", dayKey)
          .maybeSingle();

        const nextCourses = Array.from(
          new Set([
            ...(Array.isArray(existing?.courses_accessed) ? existing.courses_accessed.map(String) : []),
            course.title,
          ])
        );

        await adminDb.from("daily_activity").upsert(
          {
            user_id: access.userId,
            activity_day_ist: dayKey,
            lessons_completed: Number(existing?.lessons_completed ?? 0) + 1,
            courses_accessed: nextCourses,
          },
          { onConflict: "user_id,activity_day_ist" }
        );
      }
    }

    return apiSuccess({
      courseSlug: slug,
      completed: true,
      persisted: true,
      completedAt: enrollment.completed_at ?? nowIso,
    });
  } catch (err) {
    return apiError(err);
  }
}
