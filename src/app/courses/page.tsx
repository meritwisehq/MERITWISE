import React, { Suspense } from "react";
import type { Metadata } from "next";
import { BRAND, PRODUCTION_ORIGIN } from "@/lib/constants";
import { getCategories, getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { CourseCatalogClient } from "@/components/courses/CourseCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Courses",
  description:
    "Explore structured, self-paced courses across Technology, Electronics & Semiconductors, and Business & Management on MERITWISE.",
  alternates: { canonical: "/courses" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${PRODUCTION_ORIGIN}/courses`,
    siteName: BRAND.name,
    title: "Explore Courses | MERITWISE",
    description:
      "Structured, self-paced courses with included assessments and permanent QR-verifiable certificates.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Explore Courses | MERITWISE",
    description:
      "Structured, self-paced courses with included assessments and permanent QR-verifiable certificates.",
  },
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

  const coursesJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${PRODUCTION_ORIGIN}/courses#webpage`,
    url: `${PRODUCTION_ORIGIN}/courses`,
    name: "Explore Courses | MERITWISE",
    description:
      "Explore structured, self-paced courses across Technology, Electronics & Semiconductors, and Business & Management on MERITWISE.",
    inLanguage: "en-IN",
    isPartOf: { "@id": `${PRODUCTION_ORIGIN}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: courses.length,
      itemListElement: courses.map((course, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Course",
          name: course.title,
          description: course.shortDescription ?? course.subtitle,
          url: `${PRODUCTION_ORIGIN}/course/${course.slug}`,
          provider: {
            "@type": "Organization",
            name: BRAND.name,
            sameAs: PRODUCTION_ORIGIN,
          },
          ...(course.sellingPricePaise !== null && course.sellingPricePaise > 0
            ? {
                offers: {
                  "@type": "Offer",
                  price: (course.sellingPricePaise / 100).toFixed(2),
                  priceCurrency: "INR",
                  availability: "https://schema.org/InStock",
                  url: `${PRODUCTION_ORIGIN}/course/${course.slug}`,
                },
              }
            : {}),
        },
      })),
    },
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(coursesJsonLd) }}
      />

      <div className="max-w-[680px] mb-10 sm:mb-12 space-y-3.5">
        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(42px, 5vw, 68px)" }}
        >
          Explore courses.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.58] text-[var(--mw-ink-muted)]">
          Find a course that fits your interests, experience and ambitions.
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
