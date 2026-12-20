"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Clock, Download, Flag, ShieldCheck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Choice {
  id: string;
  text: string;
}

interface Question {
  questionId: string;
  position: number;
  topic: string;
  prompt: string;
  choices: Choice[];
}

interface TopicStat {
  topic: string;
  total: number;
  correct: number;
  percent: number;
  reviewLessonIds: string[];
}

interface AttemptState {
  id: string;
  status: string;
  courseSlug: string | null;
  courseTitle: string;
  passPercent: number;
  cooldownMinutes: number;
  questions: Question[];
  answers: Record<string, string>;
  flagged: string[];
  expiresAt: string;
  scorePercent: number | null;
  correctCount: number | null;
  totalQuestions: number;
  passed: boolean | null;
  classification: string | null;
  topicBreakdown: TopicStat[];
  credential: { id: string; public_code: string; course_title?: string } | null;
}

function formatTimer(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AttemptRunnerClient({ attemptId }: { attemptId: string }) {
  const [state, setState] = useState<AttemptState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/attempts/${encodeURIComponent(attemptId)}`, { cache: "no-store" });
      const json = (await res.json()) as {
        ok: boolean;
        data?: AttemptState;
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error?.message || "Unable to load assessment attempt.");
        return;
      }
      setState(json.data);
      setAnswers(json.data.answers ?? {});
      setFlagged(json.data.flagged ?? []);
      setRemainingMs(Math.max(0, new Date(json.data.expiresAt).getTime() - Date.now()));
    } catch {
      setError("Network error while loading assessment.");
    }
  }, [attemptId]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitAttempt = useCallback(async () => {
    if (!state || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/attempts/${encodeURIComponent(state.id)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      if (res.ok) await load();
    } finally {
      setSubmitting(false);
    }
  }, [state, submitting, answers, load]);

  useEffect(() => {
    if (!state || state.status !== "in_progress") return;
    const id = setInterval(() => {
      const left = new Date(state.expiresAt).getTime() - Date.now();
      setRemainingMs(Math.max(0, left));
      if (left <= 0) {
        clearInterval(id);
        void submitAttempt();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [state, submitAttempt]);

  const persist = async (nextAnswers: Record<string, string>, nextFlagged: string[]) => {
    setSaving(true);
    try {
      await fetch(`/api/attempts/${encodeURIComponent(attemptId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: nextAnswers, flagged: nextFlagged }),
      });
    } finally {
      setSaving(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center space-y-4">
        <p className="text-[16px] text-[var(--mw-danger)]">{error}</p>
        <Link
          href="/assessments"
          className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
        >
          Back to assessments
        </Link>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <div className="h-72 mw-surface rounded-[22px] animate-pulse" />
      </div>
    );
  }

  // Submitted / graded result view
  if (state.status !== "in_progress") {
    const passed = Boolean(state.passed);
    const weakTopics = state.topicBreakdown.filter((t) => t.percent < state.passPercent);
    const linkedInUrl = state.credential
      ? `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
          state.courseTitle
        )}&organizationName=${encodeURIComponent("MERITWISE")}&certId=${encodeURIComponent(
          state.credential.public_code
        )}&certUrl=${encodeURIComponent(`https://meritwise.in/verify/${state.credential.public_code}`)}`
      : null;

    return (
      <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-8">
        <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              className={cn(
                "inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[13.5px] font-semibold",
                passed
                  ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                  : "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]"
              )}
            >
              {passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {state.classification ?? (passed ? "Pass" : "Did Not Pass")}
            </div>
            <span className="text-[13px] text-[var(--mw-ink-subtle)]">{state.courseTitle}</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-6">
            <p className="text-[52px] font-medium tracking-[-0.04em] tabular text-[var(--mw-ink)] leading-none">
              {(state.scorePercent ?? 0).toFixed(1)}%
            </p>
            <p className="text-[15px] text-[var(--mw-ink-muted)] tabular">
              {state.correctCount ?? 0} / {state.totalQuestions} correct (Pass threshold: {state.passPercent}%)
            </p>
          </div>

          {passed && state.credential ? (
            <div className="rounded-[18px] border border-[var(--mw-gold)]/45 bg-[var(--mw-gold-soft)] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[var(--mw-ink)]">
                    Certificate of Completion issued!
                  </p>
                  <p className="font-mono text-[13px] text-[var(--mw-ink-muted)] mt-0.5">
                    Credential ID: {state.credential.public_code}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`/api/credentials/${state.credential.id}/download`}
                  className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download PDF
                </a>
                <Link
                  href={`/verify/${state.credential.public_code}`}
                  className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px] font-medium inline-flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" /> Verify link
                </Link>
                {linkedInUrl && (
                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px] font-medium inline-flex items-center gap-2"
                  >
                    Add to LinkedIn ↗
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
              Free reassessment unlocks after {state.cooldownMinutes} minutes. No additional payment is required.
            </p>
          )}
        </div>

        {/* Weak-topic revision plan */}
        {state.topicBreakdown.length > 0 && (
          <section className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-8 space-y-4">
            <h2 className="text-[19px] font-medium text-[var(--mw-ink)]">
              {weakTopics.length > 0 ? "Topic breakdown & revision focus" : "Topic breakdown"}
            </h2>
            <ul className="divide-y divide-[var(--mw-border)]">
              {state.topicBreakdown.map((t) => (
                <li key={t.topic} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[15px] font-medium text-[var(--mw-ink)]">{t.topic}</p>
                    <p className="text-[12.5px] text-[var(--mw-ink-subtle)] tabular">
                      {t.correct} / {t.total} correct
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "text-[14px] font-medium tabular",
                        t.percent >= state.passPercent ? "text-[var(--mw-success)]" : "text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]"
                      )}
                    >
                      {t.percent}%
                    </span>
                    {t.percent < state.passPercent && state.courseSlug && (
                      <Link
                        href={`/course/${state.courseSlug}`}
                        className="text-[12.5px] underline text-[var(--mw-ink)]"
                      >
                        Review
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            href="/certificates"
            className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center"
          >
            Certificate wallet
          </Link>
          <Link
            href="/my-learning"
            className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
          >
            My learning
          </Link>
        </div>
      </div>
    );
  }

  const current = state.questions[index];
  const answeredCount = Object.keys(answers).length;
  const isFlagged = current ? flagged.includes(current.questionId) : false;

  const choose = (questionId: string, choiceId: string) => {
    const next = { ...answers, [questionId]: choiceId };
    setAnswers(next);
    void persist(next, flagged);
  };

  const toggleFlag = () => {
    if (!current) return;
    const next = isFlagged
      ? flagged.filter((id) => id !== current.questionId)
      : [...flagged, current.questionId];
    setFlagged(next);
    void persist(answers, next);
  };

  return (
    <div className="min-h-screen bg-[var(--mw-bg)] pb-16">
      <div className="sticky top-0 z-30 border-b border-[var(--mw-border)] bg-[var(--mw-bg)]/95 backdrop-blur-md px-5 h-16 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[12px] text-[var(--mw-ink-subtle)] truncate">{state.courseTitle}</p>
          <p className="text-[14px] font-medium text-[var(--mw-ink)] tabular">
            Question {index + 1} of {state.questions.length} · {answeredCount} answered
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[12px] text-[var(--mw-ink-subtle)] hidden sm:inline">
            {saving ? "Saving…" : "Saved"}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[14px] font-semibold tabular",
              remainingMs < 5 * 60_000
                ? "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]"
                : "bg-[var(--mw-bg-alt)] text-[var(--mw-ink)] border border-[var(--mw-border)]"
            )}
          >
            <Clock className="w-4 h-4" />
            {formatTimer(remainingMs)}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {current && (
          <main className="lg:col-span-8 rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {current.topic}
              </span>
              <button
                type="button"
                onClick={toggleFlag}
                aria-pressed={isFlagged}
                className={cn(
                  "min-h-[36px] px-3.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5",
                  isFlagged
                    ? "bg-[var(--mw-gold-soft)] border-[var(--mw-gold)] text-[var(--mw-ink)]"
                    : "border-[var(--mw-border)] text-[var(--mw-ink-muted)]"
                )}
              >
                <Flag className="w-3.5 h-3.5" /> {isFlagged ? "Flagged" : "Flag"}
              </button>
            </div>

            <h1 className="text-[21px] sm:text-[24px] font-medium leading-[1.35] text-[var(--mw-ink)]">
              {current.prompt}
            </h1>

            <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
              {current.choices.map((c) => {
                const selected = answers[current.questionId] === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => choose(current.questionId, c.id)}
                    className={cn(
                      "w-full text-left p-4 rounded-[14px] border text-[15px] transition-all flex items-start gap-3",
                      selected
                        ? "border-[var(--mw-gold)] bg-[var(--mw-gold-soft)] text-[var(--mw-ink)] font-medium"
                        : "border-[var(--mw-border)] bg-[var(--mw-bg)] text-[var(--mw-ink-muted)] hover:border-[var(--mw-border-strong)] hover:text-[var(--mw-ink)]"
                    )}
                  >
                    <span
                      className={cn(
                        "w-5 h-5 rounded-full border shrink-0 mt-0.5 flex items-center justify-center text-[11px]",
                        selected
                          ? "border-[var(--mw-gold)] bg-[var(--mw-gold)] text-white"
                          : "border-[var(--mw-border-strong)]"
                      )}
                    >
                      {selected ? "✓" : ""}
                    </span>
                    <span>{c.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium disabled:opacity-40"
              >
                Previous
              </button>
              {index < state.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setIndex((i) => Math.min(state.questions.length - 1, i + 1))}
                  className="min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
                >
                  Next question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void submitAttempt()}
                  disabled={submitting}
                  className="min-h-[44px] px-6 rounded-full mw-gold-fill text-[#111111] text-[14px] font-semibold disabled:opacity-60"
                >
                  {submitting ? "Grading…" : "Submit assessment"}
                </button>
              )}
            </div>
          </main>
        )}

        <aside className="lg:col-span-4 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 space-y-5">
          <p className="text-[13px] font-semibold text-[var(--mw-ink)]">Question navigator</p>
          <div className="grid grid-cols-5 gap-2">
            {state.questions.map((q, i) => {
              const isAns = Boolean(answers[q.questionId]);
              const isFl = flagged.includes(q.questionId);
              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-10 rounded-[10px] text-[13px] font-medium tabular border transition-colors",
                    i === index
                      ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                      : isFl
                        ? "bg-[var(--mw-gold-soft)] border-[var(--mw-gold)] text-[var(--mw-ink)]"
                        : isAns
                          ? "bg-[var(--mw-success-bg)] border-[var(--mw-success)]/40 text-[var(--mw-ink)]"
                          : "border-[var(--mw-border)] text-[var(--mw-ink-muted)]"
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => void submitAttempt()}
            disabled={submitting}
            className="w-full min-h-[44px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium disabled:opacity-60"
          >
            {submitting ? "Submitting…" : `Submit (${answeredCount}/${state.questions.length})`}
          </button>
        </aside>
      </div>
    </div>
  );
}
