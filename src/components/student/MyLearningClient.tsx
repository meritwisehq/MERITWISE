"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { MorphTabs } from "@/components/glass/MorphTabs";

export interface EnrolledCourseItem {
  enrollmentId: string;
  courseId: string;
  slug: string;
  title: string;
  subtitle: string;
  coverImage: string | null;
  categoryName: string;
  enrolledAt: string;
  completedAt: string | null;
  accessStatus: string;
  firstLessonId: string | null;
}

export function MyLearningClient({ items }: { items: EnrolledCourseItem[] }) {
  const [filter, setFilter] = useState("all");

  const inProgress = items.filter((i) => !i.completedAt);
  const completed = items.filter((i) => Boolean(i.completedAt));
  const filtered =
    filter === "in_progress"
      ? inProgress
      : filter === "completed" || filter === "eligible"
        ? completed
        : items;

  return (
    <div className="space-y-6">
      <MorphTabs
        layoutId="my-learning-filter"
        activeId={filter}
        onChange={setFilter}
        items={[
          { id: "all", label: "All", count: items.length },
          { id: "in_progress", label: "In progress", count: inProgress.length },
          { id: "completed", label: "Completed", count: completed.length },
          { id: "eligible", label: "Eligible for certification", count: completed.length },
        ]}
      />

      {filtered.length === 0 ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
            No courses in this view yet
          </h2>
          <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-md mx-auto">
            Purchased courses appear here once your enrollment payment is confirmed. Track live
            progress, access protected lessons, and unlock your assessment and certificate upon completion.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center justify-center mt-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Explore courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((item) => {
            const href = item.firstLessonId
              ? `/learn/${item.slug}/${item.firstLessonId}`
              : `/course/${item.slug}`;
            return (
              <article
                key={item.enrollmentId}
                className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9] bg-[var(--mw-bg-alt)] overflow-hidden">
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[13px] text-[var(--mw-ink-subtle)]">
                      {item.categoryName}
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[12.5px] text-[var(--mw-ink-subtle)]">
                      <span>{item.categoryName}</span>
                      <span className="inline-flex items-center gap-1 text-[var(--mw-success)] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {item.completedAt ? "Completed" : "Enrolled"}
                      </span>
                    </div>
                    <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                      {item.title}
                    </h2>
                    {item.subtitle && (
                      <p className="text-[14px] text-[var(--mw-ink-muted)] line-clamp-2">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--mw-border)]">
                    <span className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                      Enrolled{" "}
                      {new Intl.DateTimeFormat("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(item.enrolledAt))}
                    </span>
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium hover:opacity-90"
                    >
                      {item.firstLessonId ? "Continue learning" : "Open course"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
