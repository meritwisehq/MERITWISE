import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { CourseCatalogClient } from "@/components/courses/CourseCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Courses",
  description:
    "Explore structured, self-paced courses across Technology, Electronics & Semiconductors, and Business & Management on MERITWISE.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const [{ courses, isLiveDatabase }, categories, schools] = await Promise.all([
    getPublishedCourses(),
    getCategories(),
    getSchools(),
  ]);

  const activeCategorySlugs = new Set(courses.map((c) => c.categorySlug));
  const activeSchoolIds = new Set(courses.map((c) => c.schoolId).filter(Boolean));
  const visibleCategories = categories.filter((cat) => activeCategorySlugs.has(cat.slug));
  const visibleSchools = schools.filter((s) => activeSchoolIds.has(s.id));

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
          One payment grants complete access to lessons, study materials, your final assessment,
          and a verifiable certificate upon passing.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] animate-pulse" />
        }
      >
        <CourseCatalogClient
          courses={courses}
          categories={visibleCategories}
          schools={visibleSchools}
          isLiveDatabase={isLiveDatabase}
        />
      </Suspense>
    </div>
  );
}
