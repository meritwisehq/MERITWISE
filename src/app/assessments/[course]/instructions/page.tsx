import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Info, ShieldCheck } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { StartAssessmentButton } from "@/components/assessments/StartAssessmentButton";

export const dynamic = "force-dynamic";

export default async function AssessmentInstructionsPage({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course: slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const access = await verifyCourseAccess(course.id);
  const isEnrolled = access.enrollmentId !== null || access.reason === "entitled";

  let courseCompleted = false;
  let approvedQuestions = 0;

  const readDb = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (readDb && access.userId) {
    const { data: enr } = await readDb
      .from("enrollments")
      .select("course_version_id, completed_at")
      .eq("user_id", access.userId)
      .eq("course_id", course.id)
      .eq("access_status", "active")
      .maybeSingle();

    if (enr) {
      courseCompleted = Boolean(enr.completed_at);
      const { count } = await readDb
        .from("questions")
        .select("id", { count: "exact", head: true })
        .eq("course_version_id", enr.course_version_id)
        .eq("approved", true);
      approvedQuestions = count ?? 0;
    }
  } else if (readDb && course.publishedVersionId) {
    const { count } = await readDb
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("course_version_id", course.publishedVersionId)
      .eq("approved", true);
    approvedQuestions = count ?? 0;
  }

  const qCount = approvedQuestions > 0 ? approvedQuestions : course.assessment.questions;
  const passPct = course.assessment.passPercent ?? 70;
  const passCount = qCount !== null ? Math.ceil((qCount * passPct) / 100) : null;
  const firstLesson = course.modules[0]?.lessons[0] ?? null;

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-6">
      <Link
        href={`/course/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to course
      </Link>

      <h1 className="font-editorial text-[34px] sm:text-[42px] text-[var(--mw-ink)]">
        Final assessment
      </h1>
      <p className="text-[16px] text-[var(--mw-ink-muted)]">{course.title}</p>

      <div className="mw-surface rounded-[24px] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular">
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Questions</p>
            <p className="text-[22px] font-semibold">{qCount ?? "Pending"}</p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Duration</p>
            <p className="text-[22px] font-semibold">
              {course.assessment.durationMinutes ?? 30} min
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Pass threshold</p>
            <p className="text-[22px] font-semibold">
              {passPct}%{passCount !== null && qCount !== null ? ` (${passCount}/${qCount})` : ""}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Retry cooldown</p>
            <p className="text-[22px] font-semibold">
              {course.assessment.cooldownMinutes ?? 30} min
            </p>
          </div>
        </div>

        <ul className="space-y-2.5 text-[14.5px] text-[var(--mw-ink-muted)]">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-1" />
            Included with your course enrollment — no additional assessment or certificate payment is required.
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-1" />
            Server-enforced timer keeps running if your browser closes. Free reassessment unlocks after the cooldown period.
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-1" />
            Passing generates your verified Certificate of Completion automatically inside your certificate wallet.
          </li>
        </ul>

        {isEnrolled ? (
          <div className="pt-4 border-t border-[var(--mw-border)] space-y-4">
            {approvedQuestions === 0 ? (
              <div className="rounded-[14px] border border-[var(--mw-gold)]/45 bg-[var(--mw-gold-soft)] p-4 flex items-start gap-3 text-[14px] text-[var(--mw-ink)]">
                <Info className="w-5 h-5 text-[var(--mw-deep-gold)] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium">
                    Your enrollment is active — assessment questions are being finalized.
                  </p>
                  <p className="text-[13px] text-[var(--mw-ink-muted)]">
                    No additional payment is needed. Once the approved question bank for this course
                    is published, the <strong>Start final assessment</strong> button will appear
                    right here, and passing unlocks your Certificate of Completion.
                  </p>
                </div>
              </div>
            ) : !courseCompleted ? (
              <div className="space-y-3">
                <p className="text-[14px] text-[var(--mw-ink-muted)]">
                  Complete all required lessons and click <strong>Complete course</strong> inside
                  the Lesson Studio to unlock your final assessment.
                </p>
                {firstLesson && (
                  <Link
                    href={`/learn/${course.slug}/${firstLesson.id}`}
                    className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] inline-flex items-center"
                  >
                    Return to course lessons
                  </Link>
                )}
              </div>
            ) : (
              <StartAssessmentButton courseSlug={course.slug} />
            )}

            <div className="flex flex-wrap gap-3">
              <Link
                href="/certificates"
                className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
              >
                Certificate wallet
              </Link>
              <Link
                href="/certification#assessment"
                className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
              >
                Full assessment policy
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 pt-3 border-t border-[var(--mw-border)]">
            <Link
              href={access.userId ? `/checkout/${course.slug}` : `/login?next=/checkout/${course.slug}`}
              className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] inline-flex items-center"
            >
              Enroll to unlock course &amp; assessment
            </Link>
            <Link
              href="/certification#assessment"
              className="min-h-[46px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
            >
              Full assessment policy
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
