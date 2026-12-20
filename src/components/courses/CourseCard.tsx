"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark } from "lucide-react";
import type { CourseDTO } from "@/lib/data/catalogue-source";
import { CourseArtwork } from "./CourseArtwork";
import { formatDuration, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  course: CourseDTO;
  isSaved?: boolean;
  onToggleSave?: (courseId: string) => void;
  headingAs?: "h2" | "h3";
  className?: string;
}

/**
 * Editorial course card with consistent 16:9 artwork, restrained hairline border,
 * independent accessible bookmark action, and clean price/module hierarchy.
 */
export function CourseCard({
  course,
  isSaved = false,
  onToggleSave,
  headingAs = "h3",
  className,
}: CourseCardProps) {
  const Heading = headingAs;
  const hasValidDiscount =
    course.originalPricePaise !== null &&
    course.sellingPricePaise !== null &&
    course.originalPricePaise > course.sellingPricePaise;

  const priceDisplay =
    course.status === "coming_soon"
      ? "Coming soon"
      : course.sellingPricePaise !== null && course.sellingPricePaise > 0
        ? formatINR(course.sellingPricePaise)
        : "Pricing to be announced";

  return (
    <article
      className={cn(
        "group flex flex-col rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden transition-colors duration-300 hover:border-[var(--mw-border-strong)]",
        className
      )}
    >
      <div className="relative">
        <Link
          href={`/course/${course.slug}`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)] focus-visible:ring-inset"
          aria-label={`View course: ${course.title}`}
        >
          <CourseArtwork
            src={course.coverImage}
            alt={course.title}
            categoryName={course.categoryName}
            courseCode={course.courseCode}
            imageClassName="group-hover:scale-[1.03]"
          />
        </Link>

        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(course.id)}
            aria-label={isSaved ? `Remove ${course.title} from saved` : `Save ${course.title}`}
            aria-pressed={isSaved}
            className={cn(
              "absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 backdrop-blur-md border",
              isSaved
                ? "bg-[#111111] text-[#E6C987] border-white/20 opacity-100"
                : "bg-white/85 dark:bg-[#141414]/80 text-[var(--mw-ink)] border-white/60 dark:border-white/15 opacity-90 sm:opacity-80 group-hover:opacity-100 hover:bg-white dark:hover:bg-[#202020]"
            )}
          >
            <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[13px] text-[var(--mw-ink-subtle)] mb-2.5">
          <span className="truncate font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            {course.categoryName}
          </span>
          <span className="tabular shrink-0">{course.difficultyLabel}</span>
        </div>

        <Heading className="text-[20px] sm:text-[22px] font-medium tracking-[-0.025em] leading-[1.22] text-[var(--mw-ink)]">
          <Link
            href={`/course/${course.slug}`}
            className="inline-flex items-start gap-1.5 hover:opacity-80 transition-opacity"
          >
            <span>{course.title}</span>
            <ArrowUpRight
              className="w-4 h-4 mt-1 shrink-0 text-[var(--mw-ink-subtle)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] group-hover:-translate-y-[2px] group-hover:text-[var(--mw-ink)]"
              strokeWidth={1.7}
            />
          </Link>
        </Heading>

        <p className="mt-2.5 text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)] flex-1 line-clamp-3">
          {course.shortDescription ?? course.subtitle}
        </p>

        <div className="mt-5 pt-4 border-t border-[var(--mw-border)] flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-[16px] font-semibold tabular text-[var(--mw-ink)]">
              {priceDisplay}
            </span>
            {hasValidDiscount && (
              <span className="text-[13px] tabular text-[var(--mw-ink-subtle)] line-through">
                {formatINR(course.originalPricePaise!)}
              </span>
            )}
          </div>
          <span className="text-[13px] text-[var(--mw-ink-subtle)] tabular shrink-0">
            {course.stats.modulesCount > 0
              ? `${course.stats.modulesCount} ${course.stats.modulesCount === 1 ? "module" : "modules"}`
              : "Self-paced"}
            {course.totalDurationSeconds > 0
              ? ` · ${formatDuration(course.totalDurationSeconds)}`
              : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
