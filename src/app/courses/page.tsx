import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { CourseCatalogClient } from "@/components/courses/CourseCatalogClient";

export const metadata: Metadata = {
  title: "Explore Free Courses",
  description:
    "Browse free self-paced courses on MERITWISE. Optional verified INR certification assessments available after completion.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const { courses, isLiveDatabase } = await getPublishedCourses();

  return (
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Catalogue
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] leading-tight text-[var(--mw-ink)] mt-1">
          Free self-paced courses
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)] mt-2">
          Start any lesson immediately without payment. Certification fee applies strictly if you
          opt into the formal assessment.
        </p>
      </div>

      <Suspense fallback={<div className="h-64 mw-surface rounded-[24px] animate-pulse" />}>
        <CourseCatalogClient
          courses={courses}
          categories={CATEGORIES}
          isLiveDatabase={isLiveDatabase}
        />
      </Suspense>
    </div>
  );
}
