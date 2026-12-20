import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { CourseCatalogClient } from "@/components/courses/CourseCatalogClient";

export const metadata: Metadata = {
  title: "Explore Courses",
  description:
    "Browse curated free self-paced courses on MERITWISE. Optional verified INR certification assessments available upon completion.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const { courses, isLiveDatabase } = await getPublishedCourses();

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="max-w-[680px] mb-12 sm:mb-14 space-y-4">
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 5vw, 66px)" }}
        >
          Courses.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.58] text-[var(--mw-ink-muted)]">
          Every course is free to study at your own pace. Optional certification is available once
          you finish the required lessons.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] animate-pulse" />
        }
      >
        <CourseCatalogClient
          courses={courses}
          categories={CATEGORIES}
          isLiveDatabase={isLiveDatabase}
        />
      </Suspense>
    </div>
  );
}
