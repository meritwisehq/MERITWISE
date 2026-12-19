import React from "react";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Saved Courses" };

export default function SavedPage() {
  return (
    <StudentShell title="Saved & wishlist" subtitle="Courses saved for later study.">
      <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
        No saved courses yet. Click the bookmark icon on any course card to save it here.
      </div>
    </StudentShell>
  );
}
