import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface CourseLessonProgressSnapshot {
  enrollmentId: string | null;
  courseCompleted: boolean;
  completedLessonIds: string[];
  coverageByLessonId: Record<string, number>;
  resumeByLessonId: Record<string, number>;
  hasEnrollment: boolean;
}

/**
 * Loads authoritative per-lesson progress for an authenticated learner's active
 * enrollment in a course. Used for SSR hydration on /learn/[course]/[lesson]
 * and cross-device refresh via GET /api/courses/[slug]/progress.
 */
export async function getCourseLessonProgress(params: {
  userId: string;
  courseId: string;
}): Promise<CourseLessonProgressSnapshot> {
  const empty: CourseLessonProgressSnapshot = {
    enrollmentId: null,
    courseCompleted: false,
    completedLessonIds: [],
    coverageByLessonId: {},
    resumeByLessonId: {},
    hasEnrollment: false,
  };

  const db = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!db) return empty;

  const { data: enrollment, error: enrErr } = await db
    .from("enrollments")
    .select("id, completed_at")
    .eq("user_id", params.userId)
    .eq("course_id", params.courseId)
    .eq("access_status", "active")
    .order("last_activity_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (enrErr || !enrollment) return empty;

  const { data: rows, error: progErr } = await db
    .from("lesson_progress")
    .select("lesson_id, coverage_fraction, resume_position_seconds, completed_at")
    .eq("enrollment_id", enrollment.id)
    .eq("user_id", params.userId);

  if (progErr || !rows) {
    return {
      ...empty,
      enrollmentId: String(enrollment.id),
      courseCompleted: Boolean(enrollment.completed_at),
      hasEnrollment: true,
    };
  }

  const completedLessonIds: string[] = [];
  const coverageByLessonId: Record<string, number> = {};
  const resumeByLessonId: Record<string, number> = {};

  for (const row of rows) {
    const lessonId = String(row.lesson_id);
    const cov = Number(row.coverage_fraction ?? 0);
    const resume = Number(row.resume_position_seconds ?? 0);
    if (Number.isFinite(cov) && cov > 0) {
      coverageByLessonId[lessonId] = Math.max(0, Math.min(1, cov));
    }
    if (Number.isFinite(resume) && resume > 0) {
      resumeByLessonId[lessonId] = resume;
    }
    if (row.completed_at) {
      completedLessonIds.push(lessonId);
    }
  }

  return {
    enrollmentId: String(enrollment.id),
    courseCompleted: Boolean(enrollment.completed_at),
    completedLessonIds,
    coverageByLessonId,
    resumeByLessonId,
    hasEnrollment: true,
  };
}
