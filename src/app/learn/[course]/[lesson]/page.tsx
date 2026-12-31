import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { getCourseLessonProgress } from "@/lib/data/lesson-progress";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { LessonStudioClient } from "@/components/learn/LessonStudioClient";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ course: string; lesson: string }>;
}) {
  const { course: courseSlug, lesson: lessonId } = await params;
  const course = await getCourseBySlug(courseSlug);
  if (!course) notFound();

  // Authoritative server-side paid-course ownership check BEFORE exposing lesson content
  const access = await verifyCourseAccess(course.id);
  if (!access.allowed) {
    return (
      <div className="min-h-[75svh] flex items-center justify-center px-5 py-16">
        <div className="max-w-lg w-full rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Course enrollment required
          </h1>
          <p className="text-[15px] leading-[1.65] text-[var(--mw-ink-muted)]">
            {access.reason === "unauthenticated"
              ? `Sign in and enroll in ${course.title} to unlock all video lessons, audio briefings, PDF notes, slides, assessment, and certification.`
              : access.reason === "expired"
                ? `Your access to ${course.title} has expired.`
                : access.reason === "revoked"
                  ? `Your access to ${course.title} is currently inactive.`
                  : `Purchase ${course.title} to unlock complete course access, including all lessons, resources, final assessment, and verified certificate upon passing.`}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {course.status === "published" &&
            course.enrollmentEnabled &&
            course.sellingPricePaise !== null ? (
              <Link
                href={access.userId ? `/checkout/${course.slug}` : `/login?next=/checkout/${course.slug}`}
                className="min-h-[46px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center gap-2"
              >
                Enroll Now · {formatINR(course.sellingPricePaise)}
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href={`/course/${course.slug}`}
                className="min-h-[46px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center"
              >
                View course overview
              </Link>
            )}
            <Link
              href="/courses"
              className="min-h-[46px] px-6 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
            >
              Browse courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const currentLesson = allLessons.find((l) => l.id === lessonId || l.externalId === lessonId);
  if (!currentLesson) notFound();

  const progressSnapshot = access.userId
    ? await getCourseLessonProgress({ userId: access.userId, courseId: course.id })
    : {
        enrollmentId: null,
        courseCompleted: false,
        completedLessonIds: [],
        coverageByLessonId: {},
        resumeByLessonId: {},
        hasEnrollment: false,
      };

  return (
    <LessonStudioClient
      course={course}
      currentLesson={currentLesson}
      initialCompletedIds={progressSnapshot.completedLessonIds}
      initialCoverageMap={progressSnapshot.coverageByLessonId}
      initialCourseCompleted={progressSnapshot.courseCompleted}
      hasEnrollment={progressSnapshot.hasEnrollment}
    />
  );
}
