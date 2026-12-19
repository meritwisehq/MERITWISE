import React from "react";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Private Notes & Bookmarks" };

export default function NotesPage() {
  return (
    <StudentShell
      title="Private notes"
      subtitle="Your timestamped notes and playback bookmarks, visible only to your account."
    >
      <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
        No saved notes yet. Add notes directly inside the Lesson Studio under “My notes &amp;
        bookmarks”.
      </div>
    </StudentShell>
  );
}
