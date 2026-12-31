"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import type { CategoryDTO, CourseDTO } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";

interface DomainCourseCarouselsProps {
  categories: readonly CategoryDTO[];
  courses: readonly CourseDTO[];
}

function DomainRail({
  category,
  courses,
  index,
}: {
  category: CategoryDTO;
  courses: readonly CourseDTO[];
  index: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      id={`domain-${category.slug}`}
      className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20 border-t border-[var(--mw-border)] scroll-mt-24"
      aria-labelledby={`domain-heading-${category.slug}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9 sm:mb-11">
        <div className="space-y-2.5 max-w-[640px]">
          <p className="inline-flex items-center gap-2.5 text-[11.5px] font-medium uppercase tracking-[0.15em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            <span className="tabular">{String(index + 1).padStart(2, "0")}</span>
            <MeritwiseAccent className="h-[5.5px] w-auto" />
            <span>{category.schoolName ?? "MERITWISE School"}</span>
          </p>
          <h2
            id={`domain-heading-${category.slug}`}
            className="font-serif font-normal tracking-[-0.025em] leading-[1.06] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(30px, 3.8vw, 48px)" }}
          >
            {category.name}
          </h2>
          {category.description && (
            <p className="text-[14.5px] sm:text-[15.5px] leading-[1.55] text-[var(--mw-ink-muted)] max-w-[54ch]">
              {category.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <Link
            href={`/courses?category=${encodeURIComponent(category.slug)}`}
            className="inline-flex items-center min-h-[40px] text-[14px] font-medium text-[var(--mw-ink)]"
          >
            <span className="mw-link-underline">
              View all ({courses.length})
            </span>
          </Link>

          {courses.length > 1 && (
            <div className="hidden sm:inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByAmount("prev")}
                aria-label={`Scroll ${category.name} courses left`}
                className="w-9 h-9 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount("next")}
                aria-label={`Scroll ${category.name} courses right`}
                className="w-9 h-9 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal snap-scrolling course rail */}
      <div
        ref={trackRef}
        className="flex gap-6 sm:gap-7 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 scroll-pl-5 sm:scroll-pl-8 lg:scroll-pl-12"
      >
        {courses.map((course) => (
          <article
            key={course.id}
            className="group shrink-0 w-[84vw] sm:w-[60vw] md:w-[46%] lg:w-[36%] max-w-[460px] snap-start flex flex-col"
          >
            <Link
              href={`/course/${course.slug}`}
              className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] bg-[var(--mw-bg-alt)] block border border-[var(--mw-border)]"
            >
              {course.coverImage ? (
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                />
              ) : (
                <div className="w-full h-full flex flex-col justify-between p-6">
                  <span className="font-mono text-[11.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {course.courseCode ?? ""}
                  </span>
                  <span className="text-[14px] font-medium text-[var(--mw-ink-muted)]">
                    {course.categoryName}
                  </span>
                </div>
              )}
            </Link>

            <div className="pt-4 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-[12.5px] text-[var(--mw-ink-subtle)] mb-1.5 gap-2">
                <span className="truncate">{course.categoryName}</span>
                <span className="tabular shrink-0">
                  {course.difficultyLabel}
                  {course.totalDurationSeconds > 0
                    ? ` · ${formatDuration(course.totalDurationSeconds)}`
                    : ""}
                </span>
              </div>

              <h3 className="text-[20px] sm:text-[22px] font-medium tracking-[-0.025em] leading-[1.22] text-[var(--mw-ink)]">
                <Link
                  href={`/course/${course.slug}`}
                  className="inline-flex items-start gap-1.5 group-hover:opacity-80 transition-opacity"
                >
                  <span>{course.title}</span>
                  <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-70 group-hover:translate-x-0" />
                </Link>
              </h3>

              <p className="mt-2 text-[14px] sm:text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)] flex-1 line-clamp-2">
                {course.shortDescription ?? course.subtitle}
              </p>

              <div className="mt-4 pt-3.5 border-t border-[var(--mw-border)] flex items-center justify-between text-[13.5px]">
                <span className="font-medium text-[var(--mw-ink)] tabular">
                  {course.status === "coming_soon"
                    ? "Coming Soon"
                    : course.sellingPricePaise !== null
                      ? formatINR(course.sellingPricePaise)
                      : "Pricing TBA"}
                </span>
                <span className="text-[var(--mw-ink-subtle)] tabular">
                  {course.stats.modulesCount > 0
                    ? `${course.stats.modulesCount} ${course.stats.modulesCount === 1 ? "module" : "modules"}`
                    : "Self-paced"}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Separate horizontal scrolling course section for each populated domain,
 * rendered directly beneath "Explore by domain".
 */
export function DomainCourseCarousels({
  categories,
  courses,
}: DomainCourseCarouselsProps) {
  const populated = categories
    .map((category) => ({
      category,
      courses: courses.filter((c) => c.categorySlug === category.slug),
    }))
    .filter((item) => item.courses.length > 0);

  if (populated.length === 0) return null;

  return (
    <div aria-label="Courses by domain">
      {populated.map(({ category, courses: domainCourses }, index) => (
        <DomainRail
          key={category.slug}
          category={category}
          courses={domainCourses}
          index={index}
        />
      ))}
    </div>
  );
}
