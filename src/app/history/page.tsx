import React from "react";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Permanent Learning History" };

export default function HistoryPage() {
  return (
    <StudentShell
      title="Permanent history"
      subtitle="Paginated timeline of enrollments, lesson completions, payments, receipts, attempts, awards, and downloads."
    >
      <div className="mw-surface rounded-[22px] p-8 space-y-2 text-center">
        <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">No recorded events yet</h2>
        <p className="text-[14px] text-[var(--mw-ink-muted)]">
          Historical titles and policy snapshots are retained even if a course is later archived.
          Sign in with Google to synchronize events across sessions and devices.
        </p>
      </div>
    </StudentShell>
  );
}
