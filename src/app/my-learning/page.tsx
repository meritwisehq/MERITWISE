"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { MorphTabs } from "@/components/glass/MorphTabs";

export default function MyLearningPage() {
  const [filter, setFilter] = useState("all");

  return (
    <StudentShell
      title="My learning"
      subtitle="Resume any started course, review completed versions, or check certification eligibility."
    >
      <MorphTabs
        layoutId="my-learning-filter"
        activeId={filter}
        onChange={setFilter}
        items={[
          { id: "all", label: "All", count: 0 },
          { id: "in_progress", label: "In progress", count: 0 },
          { id: "completed", label: "Completed", count: 0 },
          { id: "eligible", label: "Eligible for certification", count: 0 },
        ]}
      />

      <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
        <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
          No courses in this view yet
        </h2>
        <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-md mx-auto">
          Start any free course from the catalogue. Required lessons completed while signed in are
          saved permanently against the pinned course version.
        </p>
        <Link
          href="/courses"
          className="inline-flex items-center justify-center mt-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
        >
          Browse free courses
        </Link>
      </div>
    </StudentShell>
  );
}
