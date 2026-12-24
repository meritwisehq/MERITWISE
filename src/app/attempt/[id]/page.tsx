import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { SignatureLogo } from "@/components/brand/SignatureLogo";
import {
  AssessmentRunnerClient,
  type RunnerQuestion,
} from "@/components/assessments/AssessmentRunnerClient";
import { formatDateIST } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Assessment Session",
  robots: { index: false, follow: false },
};

export default async function AssessmentAttemptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/attempt/${id}`)}`);
  }

  const supabase = await createServerSupabaseClient();
  let attempt: {
    id: string;
    course_version_id: string | null;
    status: string;
    started_at: string | null;
    expires_at: string | null;
    submitted_at: string | null;
    total_questions: number | null;
    score_percent: number | null;
    passed: boolean | null;
  } | null = null;
  let questions: RunnerQuestion[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("assessment_attempts")
      .select(
        "id, course_version_id, status, started_at, expires_at, submitted_at, total_questions, score_percent, passed"
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    attempt = data;

    if (attempt && attempt.status === "in_progress" && attempt.course_version_id) {
      const { data: qRows } = await supabase
        .from("questions")
        .select("id, prompt, options")
        .eq("course_version_id", attempt.course_version_id)
        .eq("approved", true)
        .order("id", { ascending: true });

      questions = (qRows ?? []).map((q) => ({
        id: String(q.id),
        prompt: String(q.prompt ?? ""),
        options: Array.isArray(q.options) ? q.options.map((o) => String(o)) : [],
      }));
    }
  }

  return (
    <div className="min-h-[100svh] bg-[var(--mw-bg)] flex flex-col">
      {/* Focused distraction-free session header */}
      <header className="sticky top-0 z-30 border-b border-[var(--mw-border)] bg-[var(--mw-bg)]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1040px] h-[64px] px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <SignatureLogo size="sm" showWordmark />
            <span className="hidden sm:block w-px h-4 bg-[var(--mw-border-strong)]" aria-hidden="true" />
            <span className="hidden sm:inline text-[13px] font-medium text-[var(--mw-ink-muted)] truncate">
              Assessment Session
            </span>
          </div>
          <Link
            href="/assessments"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[780px] px-5 sm:px-8 py-12 sm:py-20">
        {!attempt ? (
          <div className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 sm:p-10 space-y-5 text-center">
            <MeritwiseAccent className="h-[10px] w-auto mx-auto" />
            <h1 className="text-[26px] sm:text-[30px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
              Assessment session not found
            </h1>
            <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[44ch] mx-auto">
              This session may have expired, been submitted already, or belongs to a different
              account.
            </p>
            <div className="pt-2">
              <Link href="/assessments" className="mw-btn-primary h-[48px] px-7 text-[14.5px]">
                Back to assessments
              </Link>
            </div>
          </div>
        ) : attempt.status === "in_progress" && questions.length > 0 ? (
          <AssessmentRunnerClient
            attemptId={attempt.id}
            expiresAt={attempt.expires_at}
            questions={questions}
          />
        ) : (
          <div className="space-y-8">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                <MeritwiseAccent className="h-[6.5px] w-auto" />
                <span>Status: {attempt.status.replace("_", " ")}</span>
              </p>
              <h1
                className="font-medium tracking-[-0.04em] leading-[1.05] text-[var(--mw-ink)]"
                style={{ fontSize: "clamp(32px, 4.2vw, 48px)" }}
              >
                {attempt.status === "submitted"
                  ? "Assessment submitted."
                  : "Formal course assessment."}
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 border-y border-[var(--mw-border)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--mw-border)]">
              <div className="py-5 sm:pr-6">
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">Questions</p>
                <p className="mt-1 text-[24px] font-medium tabular text-[var(--mw-ink)]">
                  {attempt.total_questions ?? "—"}
                </p>
              </div>
              <div className="py-5 sm:px-6">
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Window expires
                </p>
                <p className="mt-1 text-[16px] font-medium tabular text-[var(--mw-ink)]">
                  {attempt.expires_at ? formatDateIST(attempt.expires_at, true) : "—"}
                </p>
              </div>
              <div className="py-5 sm:pl-6">
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">Result</p>
                <p className="mt-1 text-[20px] font-medium text-[var(--mw-ink)] tabular">
                  {attempt.score_percent !== null
                    ? `${attempt.score_percent}%${attempt.passed ? " · Passed" : ""}`
                    : "Pending"}
                </p>
              </div>
            </div>

            <div className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-9 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[var(--mw-gold)] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <h2 className="text-[17px] font-medium text-[var(--mw-ink)]">
                    {attempt.status === "submitted"
                      ? "Your submission is recorded."
                      : "Server-timed session active."}
                  </h2>
                  <p className="text-[14.5px] leading-[1.65] text-[var(--mw-ink-muted)]">
                    {attempt.status === "submitted"
                      ? "If you passed, your Certificate of Completion is issued automatically and available in your certificate wallet."
                      : "Question delivery and auto-grading connect directly to the approved course question bank. Keep this window open while completing your attempt."}
                  </p>
                </div>
              </div>
              <div className="pt-3 flex flex-wrap gap-3">
                <Link
                  href={attempt.passed ? "/certificates" : "/assessments"}
                  className="mw-btn-primary h-[46px] px-6 text-[14px]"
                >
                  {attempt.passed ? "Open certificate wallet" : "Return to assessments"}
                </Link>
                <Link href="/dashboard" className="mw-btn-secondary h-[46px] px-6 text-[14px]">
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
