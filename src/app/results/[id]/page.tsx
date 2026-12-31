import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Award, BookOpen, RefreshCw } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { classifyScore } from "@/lib/domain/assessments";
import { formatDateIST } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Assessment Results",
  robots: { index: false, follow: false },
};

export default async function AssessmentResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/results/${id}`)}`);
  }

  const supabase = await createServerSupabaseClient();
  let attempt: {
    id: string;
    course_version_id: string | null;
    status: string;
    started_at: string | null;
    submitted_at: string | null;
    total_questions: number | null;
    score_percent: number | null;
    passed: boolean | null;
  } | null = null;

  let courseSlug: string | null = null;
  let courseTitle = "Course Assessment";
  let passPercent = 70;

  if (supabase) {
    const { data } = await supabase
      .from("assessment_attempts")
      .select(
        "id, course_version_id, status, started_at, submitted_at, total_questions, score_percent, passed"
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    attempt = data;

    if (attempt?.course_version_id) {
      const { data: cv } = await supabase
        .from("course_versions")
        .select("course_id, assessment_pass_percent")
        .eq("id", attempt.course_version_id)
        .maybeSingle();
      if (cv?.assessment_pass_percent) {
        passPercent = Number(cv.assessment_pass_percent);
      }
      if (cv?.course_id) {
        const { data: c } = await supabase
          .from("courses")
          .select("slug, title")
          .eq("id", cv.course_id)
          .maybeSingle();
        if (c) {
          courseSlug = String(c.slug);
          courseTitle = String(c.title);
        }
      }
    }
  }

  if (!attempt) {
    return (
      <StudentShell title="Assessment Results" subtitle="Attempt details and classification.">
        <EmptyState
          title="Result not found"
          description="We could not find a graded assessment attempt matching this reference under your account."
          actionLabel="View assessments"
          actionHref="/assessments"
        />
      </StudentShell>
    );
  }

  if (attempt.status === "active") {
    redirect(`/attempt/${attempt.id}`);
  }

  const scorePercent = attempt.score_percent !== null ? Number(attempt.score_percent) : 0;
  const passed = Boolean(attempt.passed);
  const classification = classifyScore(scorePercent, passPercent);
  const nextEligibleAt =
    !passed && attempt.submitted_at
      ? new Date(new Date(attempt.submitted_at).getTime() + 30 * 60_000)
      : null;

  return (
    <StudentShell
      title="Assessment Results"
      subtitle={courseTitle}
    >
      <div className="space-y-6 max-w-[820px]">
        <Link
          href="/assessments"
          className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to assessments
        </Link>

        <section className="mw-surface rounded-[26px] p-7 sm:p-9 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold uppercase tracking-wider ${
                  passed
                    ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                    : "bg-[var(--mw-warning-bg)] text-[var(--mw-warning)]"
                }`}
              >
                {passed ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Passed · {classification}
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" /> {classification}
                  </>
                )}
              </span>
              <h2 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.03em] text-[var(--mw-ink)] tabular">
                {scorePercent.toFixed(1)}%
              </h2>
              <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
                Pass threshold: {passPercent}% · Total questions: {attempt.total_questions ?? "—"}
                {attempt.submitted_at && (
                  <> · Submitted {formatDateIST(attempt.submitted_at)}</>
                )}
              </p>
            </div>

            {passed ? (
              <Link
                href="/certificates"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[14px]"
              >
                <Award className="w-4 h-4" /> Open certificate wallet
              </Link>
            ) : courseSlug ? (
              <Link
                href={`/assessments/${courseSlug}/instructions`}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[14px]"
              >
                <RefreshCw className="w-4 h-4" /> Reassessment instructions
              </Link>
            ) : null}
          </div>

          <div className="border-t border-[var(--mw-border)] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
            <div className="space-y-1">
              <p className="font-medium text-[var(--mw-ink)]">Classification bands</p>
              <p className="text-[var(--mw-ink-muted)]">
                ≥95% Gold Distinction · ≥85% Distinction · ≥75% First Class · ≥{passPercent}% Pass
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-[var(--mw-ink)]">
                {passed ? "Credential status" : "Next free reassessment"}
              </p>
              <p className="text-[var(--mw-ink-muted)]">
                {passed
                  ? "Your verified Certificate of Completion is prepared automatically with no extra fee."
                  : nextEligibleAt
                  ? `Eligible after ${formatDateIST(nextEligibleAt.toISOString())} (30-minute cooldown). No extra payment required.`
                  : "Eligible after the published cooldown period."}
              </p>
            </div>
          </div>

          {!passed && courseSlug && (
            <div className="rounded-[16px] border border-[var(--mw-border)] bg-[var(--mw-surface-muted)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <BookOpen className="w-4 h-4 text-[var(--mw-gold)] mt-0.5 shrink-0" />
                <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                  Review your course modules and lesson notes before retrying. Answer keys remain
                  private to preserve assessment integrity.
                </p>
              </div>
              <Link
                href={`/course/${courseSlug}`}
                className="text-[13.5px] font-medium text-[var(--mw-ink)] underline underline-offset-4 shrink-0"
              >
                Review course
              </Link>
            </div>
          )}
        </section>
      </div>
    </StudentShell>
  );
}
