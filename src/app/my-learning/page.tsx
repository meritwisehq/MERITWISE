import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { MyLearningClient, type EnrolledCourseItem } from "@/components/student/MyLearningClient";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { getPublishedCourses } from "@/lib/data/catalogue-source";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Learning" };

export default async function MyLearningPage() {
  const user = await getCurrentUser();
  const items: EnrolledCourseItem[] = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    const { courses } = await getPublishedCourses();
    const byId = new Map(courses.map((c) => [c.id, c]));

    if (supabase) {
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select("id, course_id, enrolled_at, completed_at, access_status")
        .eq("user_id", user.id)
        .eq("access_status", "active")
        .order("enrolled_at", { ascending: false });

      for (const enr of enrollments ?? []) {
        const course = byId.get(String(enr.course_id));
        if (!course) continue;
        items.push({
          enrollmentId: String(enr.id),
          courseId: course.id,
          slug: course.slug,
          title: course.title,
          subtitle: course.shortDescription ?? course.subtitle,
          coverImage: course.coverImage,
          categoryName: course.categoryName,
          enrolledAt: String(enr.enrolled_at),
          completedAt: enr.completed_at ? String(enr.completed_at) : null,
          accessStatus: String(enr.access_status),
          firstLessonId: course.modules[0]?.lessons[0]?.id ?? null,
        });
      }
    }
  }

  return (
    <StudentShell
      title="My learning"
      subtitle="Resume your enrolled courses, track live progress, and unlock your final assessment and certificate."
    >
      {!user ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
            Sign in to view your courses
          </h2>
          <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-md mx-auto">
            Your enrolled courses, progress, assessments, and certificates stay synced across devices.
          </p>
          <Link
            href="/login?next=/my-learning"
            className="inline-flex items-center justify-center mt-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : (
        <MyLearningClient items={items} />
      )}
    </StudentShell>
  );
}
