"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import type { CourseDTO, CategoryDTO } from "@/lib/data/catalogue-source";
import { cn } from "@/lib/utils";

interface SubjectExplorerProps {
  categories: readonly CategoryDTO[];
  courses: readonly CourseDTO[];
}

/**
 * Editorial "Explore by domain" section.
 * Warm porcelain / ivory / antique-gold surfaces matching the rest of MERITWISE
 * in both light and dark modes (zero cool slate or blue-grey tints).
 */
export function SubjectExplorer({ categories, courses }: SubjectExplorerProps) {
  const populated = categories
    .map((cat) => {
      const matching = courses.filter((c) => c.categorySlug === cat.slug);
      return {
        category: cat,
        count: matching.length,
      };
    })
    .filter((item) => item.count > 0);

  if (populated.length === 0) return null;

  const isSingle = populated.length === 1;

  return (
    <section
      className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32 border-t border-[var(--mw-border)]"
      aria-labelledby="subjects-heading"
    >
      {/* Header matching the editorial eyebrow + serif heading rhythm */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
        <div className="space-y-3.5 max-w-[660px]">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            Discover your interests
          </p>
          <h2
            id="subjects-heading"
            className="font-medium tracking-[-0.035em] leading-[1.04] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(34px, 4.6vw, 60px)" }}
          >
            Explore by{" "}
            <span className="font-serif italic font-normal text-[var(--mw-ink)]">
              domain
            </span>
            <MeritwiseAccent className="inline-block ml-2.5 mb-2 h-[7px] w-auto align-middle" />
          </h2>
        </div>

        <p className="text-[15.5px] sm:text-[16.5px] leading-[1.55] text-[var(--mw-ink-muted)] md:text-right max-w-[340px]">
          Find the right course for your interests and professional goals.
        </p>
      </div>

      {/* Warm theme-matched domain cards */}
      <div
        className={cn(
          "grid gap-6",
          isSingle
            ? "grid-cols-1"
            : populated.length === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        )}
      >
        {populated.map(({ category, count }, idx) => (
          <motion.div
            key={category.slug}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            <Link
              href={`/courses?category=${encodeURIComponent(category.slug)}`}
              className={cn(
                "group relative flex h-full flex-col justify-between overflow-hidden rounded-[26px]",
                "border border-[var(--mw-border)] bg-[var(--mw-surface)]",
                "dark:bg-[var(--mw-bg-alt)] dark:border-[var(--mw-border)]",
                "shadow-[0_18px_48px_-32px_rgba(17,17,17,0.12)]",
                "transition-all duration-300 ease-out",
                "hover:border-[var(--mw-gold)]/45 hover:shadow-[0_22px_54px_-28px_rgba(138,105,47,0.18)]",
                isSingle ? "min-h-[290px] sm:min-h-[340px] p-8 sm:p-12" : "min-h-[260px] p-7 sm:p-9"
              )}
            >
              {/* Subtle warm champagne wash (never blue-grey / slate) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(232,213,163,0.22),transparent_62%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(189,153,83,0.12),transparent_62%)]"
              />

              <div className="relative z-10 space-y-5">
                <p className="inline-flex items-center gap-2.5 text-[11.5px] font-medium uppercase tracking-[0.14em] text-[var(--mw-ink-muted)]">
                  <span className="tabular text-[var(--mw-ink-subtle)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <MeritwiseAccent className="h-[5.5px] w-auto" />
                  <span>{category.schoolName ?? "MERITWISE School"}</span>
                </p>

                <div className="space-y-3">
                  <h3
                    className="font-serif font-normal tracking-[-0.025em] leading-[1.06] text-[var(--mw-ink)] transition-transform duration-300 ease-out group-hover:translate-x-0.5"
                    style={{ fontSize: isSingle ? "clamp(34px, 4vw, 52px)" : "clamp(28px, 2.8vw, 38px)" }}
                  >
                    {category.name}
                  </h3>
                  <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[460px]">
                    {category.description}
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-10 flex items-center justify-between gap-4 pt-5 border-t border-[var(--mw-border)]">
                <span className="text-[13.5px] text-[var(--mw-ink-muted)] tabular">
                  {count > 0
                    ? `${count} ${count === 1 ? "course" : "courses"}`
                    : "Curriculum in preparation"}
                </span>

                <span className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[var(--mw-ink)]">
                  <span>Explore</span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] transition-all duration-250 ease-out group-hover:border-[var(--mw-gold)] group-hover:bg-[var(--mw-gold)]/10">
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--mw-ink)] transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.65}
                    />
                  </span>
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
