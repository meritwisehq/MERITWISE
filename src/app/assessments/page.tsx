import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Assessments" };

export default function AssessmentsPage() {
  return (
    <StudentShell
      title="Assessments"
      subtitle="Eligible certification assessments, active attempts, cooldown timers, and past results."
    >
      <div className="mw-surface rounded-[22px] p-8 space-y-3 text-center">
        <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">
          No active or eligible assessments
        </h2>
        <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-md mx-auto">
          Complete a course&apos;s required lessons first to unlock eligibility. Default rules: 25
          questions, 30 minutes, ≥70% to pass, free retries after 30 minutes.
        </p>
        <Link
          href="/courses"
          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
        >
          Browse courses
        </Link>
      </div>
    </StudentShell>
  );
}
