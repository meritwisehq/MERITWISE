"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { cn } from "@/lib/utils";

export interface RunnerQuestion {
  id: string;
  prompt: string;
  options: string[];
}

interface AssessmentRunnerClientProps {
  attemptId: string;
  expiresAt: string | null;
  questions: RunnerQuestion[];
}

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AssessmentRunnerClient({
  attemptId,
  expiresAt,
  questions,
}: AssessmentRunnerClientProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "offline">("idle");
  const [error, setError] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    expiresAt ? Math.max(0, new Date(expiresAt).getTime() - Date.now()) : 30 * 60_000
  );

  useEffect(() => {
    if (!expiresAt) return;
    const target = new Date(expiresAt).getTime();
    const id = setInterval(() => {
      setRemainingMs(Math.max(0, target - Date.now()));
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  // Debounced autosave of selected answers to the server
  useEffect(() => {
    const keys = Object.keys(answers);
    if (keys.length === 0) return;
    setSaveState("saving");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/attempts/${encodeURIComponent(attemptId)}/answers`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });
        setSaveState(res.ok ? "saved" : "offline");
      } catch {
        setSaveState("offline");
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [answers, attemptId]);

  const current = questions[index];
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const progressPercent = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/attempts/${encodeURIComponent(attemptId)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message ?? "Could not submit assessment. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(`/results/${encodeURIComponent(attemptId)}`);
      router.refresh();
    } catch {
      setError("Network error while submitting. Please try again.");
      setSubmitting(false);
    }
  };

  if (!current) return null;

  return (
    <div className="space-y-8">
      {/* Live progress + countdown bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4 text-[13.5px]">
          <span className="inline-flex items-center gap-2 text-[var(--mw-ink-muted)] tabular">
            <MeritwiseAccent className="h-[6.5px] w-auto" />
            <span>
              Question {index + 1} of {questions.length} · {answeredCount} answered
              {saveState === "saving" && " · Saving…"}
              {saveState === "saved" && " · Saved"}
              {saveState === "offline" && " · Offline"}
            </span>
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-mono font-medium tabular",
              remainingMs < 5 * 60_000
                ? "text-[var(--mw-danger)]"
                : "text-[var(--mw-ink)]"
            )}
          >
            <Clock className="w-4 h-4" />
            {formatRemaining(remainingMs)}
          </span>
        </div>
        <div className="h-[4px] w-full rounded-full bg-[var(--mw-border)] overflow-hidden">
          <div
            className="h-full mw-gold-fill rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9 space-y-6">
        <h2 className="text-[20px] sm:text-[23px] font-medium tracking-[-0.02em] leading-[1.35] text-[var(--mw-ink)]">
          {current.prompt}
        </h2>

        <div className="space-y-2.5" role="radiogroup" aria-label={`Question ${index + 1}`}>
          {current.options.map((option, optIdx) => {
            const selected = answers[current.id] === optIdx;
            return (
              <button
                key={`${current.id}-${optIdx}`}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: optIdx }))}
                className={cn(
                  "w-full text-left p-4 sm:p-5 rounded-[14px] border flex items-start gap-3.5 transition-all",
                  selected
                    ? "border-[var(--mw-gold)] bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                    : "border-[var(--mw-border)] bg-[var(--mw-bg)]/40 text-[var(--mw-ink-muted)] hover:border-[var(--mw-border-strong)] hover:text-[var(--mw-ink)]"
                )}
              >
                <span
                  className={cn(
                    "w-5 h-5 rounded-full border shrink-0 mt-0.5 flex items-center justify-center transition-colors",
                    selected
                      ? "border-[var(--mw-gold)] bg-[var(--mw-gold)] text-white"
                      : "border-[var(--mw-border-strong)]"
                  )}
                  aria-hidden="true"
                >
                  {selected && <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} />}
                </span>
                <span className="text-[15px] leading-[1.5]">{option}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="text-[13.5px] text-[var(--mw-danger)]">
            {error}
          </p>
        )}
      </div>

      {/* Navigation + submit */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="mw-btn-secondary h-[46px] px-5 text-[14px] disabled:opacity-40 disabled:pointer-events-none"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        <div className="flex items-center gap-3">
          {index < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="mw-btn-primary h-[46px] px-6 text-[14px]"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="mw-btn-primary h-[46px] px-7 text-[14.5px] disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit assessment"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
