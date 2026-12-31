"use client";

import React from "react";
import { AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";
import type { CourseReadinessReport } from "@/lib/domain/course-readiness";
import { cn } from "@/lib/utils";

interface CourseReadinessChecklistProps {
  report: CourseReadinessReport;
  title?: string;
  className?: string;
}

/**
 * Admin readiness checklist that distinguishes mandatory enrolment blockers
 * from recommended enhancements without exposing raw engineering warnings publicly.
 */
export function CourseReadinessChecklist({
  report,
  title = "Publishing readiness",
  className,
}: CourseReadinessChecklistProps) {
  return (
    <section
      className={cn(
        "rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 sm:p-6 space-y-4",
        className
      )}
      aria-label={title}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--mw-border)]">
        <div className="space-y-0.5">
          <h3 className="text-[15.5px] font-medium text-[var(--mw-ink)]">{title}</h3>
          <p className="text-[13px] text-[var(--mw-ink-subtle)] tabular">
            {report.passedChecks} of {report.totalChecks} checks passed ({report.score}%)
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-medium",
            report.readyForEnrolment
              ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
              : "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]"
          )}
        >
          {report.readyForEnrolment ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Ready for enrolment
            </>
          ) : (
            <>
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              {report.blockingFailures.length} blocking{" "}
              {report.blockingFailures.length === 1 ? "issue" : "issues"}
            </>
          )}
        </span>
      </div>

      <ul className="divide-y divide-[var(--mw-border)]">
        {report.items.map((item) => (
          <li key={item.id} className="py-2.5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5 min-w-0">
              {item.passed ? (
                <CheckCircle2
                  className="w-4 h-4 text-[var(--mw-success)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : item.blocking ? (
                <ShieldAlert
                  className="w-4 h-4 text-[var(--mw-danger)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 text-[var(--mw-warning)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium text-[var(--mw-ink)]">{item.label}</p>
                <p className="text-[12.5px] text-[var(--mw-ink-muted)] leading-[1.45]">
                  {item.detail}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "text-[12px] font-medium shrink-0",
                item.passed
                  ? "text-[var(--mw-success)]"
                  : item.blocking
                    ? "text-[var(--mw-danger)]"
                    : "text-[var(--mw-warning)]"
              )}
            >
              {item.passed ? "Complete" : item.blocking ? "Required" : "Recommended"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
