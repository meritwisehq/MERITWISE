"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import type { CourseDTO, CategoryDTO } from "@/lib/data/catalogue-source";
import { cn } from "@/lib/utils";

interface SubjectExplorerProps {
  categories: readonly CategoryDTO[];
  courses: readonly CourseDTO[];
}

/**
 * Editorial subject explorer — large typography rows separated by hairlines.
 * Desktop reveals the corresponding art-directed cover image on hover/focus.
 * Only lists subjects that have published courses.
 */
export function SubjectExplorer({ categories, courses }: SubjectExplorerProps) {
  const populated = categories
    .map((cat) => {
      const matching = courses.filter((c) => c.categorySlug === cat.slug);
      return {
        category: cat,
        count: matching.length,
        cover: matching.find((c) => c.coverImage)?.coverImage ?? null,
      };
    });

  const [activeSlug, setActiveSlug] = useState<string>(populated[0]?.category.slug ?? "");
  const activeItem = populated.find((p) => p.category.slug === activeSlug) ?? populated[0];

  if (populated.length === 0) return null;

  return (
    <section
      className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32 border-t border-[var(--mw-border)]"
      aria-labelledby="subjects-heading"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
        <h2
          id="subjects-heading"
          className="font-medium tracking-[-0.04em] leading-[1.03] text-[var(--mw-ink)] max-w-[620px]"
          style={{ fontSize: "clamp(36px, 5vw, 68px)" }}
        >
          Browse by discipline.
        </h2>
        <Link
          href="/courses"
          className="mw-link-underline text-[15px] font-medium text-[var(--mw-ink)] shrink-0 min-h-[44px]"
        >
          View all courses
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Typographic rows */}
        <ul className="lg:col-span-7 divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {populated.map(({ category, count }, idx) => {
            const isActive = activeSlug === category.slug;
            return (
              <li key={category.slug}>
                <Link
                  href={`/courses?category=${encodeURIComponent(category.slug)}`}
                  onMouseEnter={() => setActiveSlug(category.slug)}
                  onFocus={() => setActiveSlug(category.slug)}
                  className={cn(
                    "group flex items-center justify-between gap-6 py-7 sm:py-9 transition-colors",
                    isActive ? "text-[var(--mw-ink)]" : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  <div className="flex items-baseline gap-5 sm:gap-8 min-w-0">
                    <span
                      className={cn(
                        "text-[13px] font-medium tabular shrink-0 transition-colors",
                        isActive ? "text-[var(--mw-gold)]" : "text-[var(--mw-ink-subtle)]"
                      )}
                    >
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <span
                        className="block font-medium tracking-[-0.035em] leading-[1.08] transition-transform duration-300 ease-out group-hover:translate-x-1.5"
                        style={{ fontSize: "clamp(26px, 3.2vw, 44px)" }}
                      >
                        {category.name}
                      </span>
                      <span className="block mt-2 text-[14.5px] sm:text-[15px] text-[var(--mw-ink-muted)] max-w-[440px]">
                        {category.description}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[13px] text-[var(--mw-ink-subtle)] tabular hidden sm:inline">
                      {count} {count === 1 ? "course" : "courses"}
                    </span>
                    <ArrowUpRight
                      className="w-5 h-5 transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.6}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop interactive reveal */}
        <div className="hidden lg:block lg:col-span-5 sticky top-28">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[var(--mw-bg-alt)] border border-[var(--mw-border)] shadow-[0_18px_48px_-28px_rgba(17,17,17,0.14)] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {activeItem?.cover ? (
                <motion.img
                  key={activeItem.category.slug}
                  src={activeItem.cover}
                  alt={activeItem.category.name}
                  initial={{ opacity: 0, scale: 1.035 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : activeItem ? (
                <motion.div
                  key={activeItem.category.slug}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="p-8 space-y-2.5 text-left w-full"
                >
                  <p className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    <MeritwiseAccent className="h-[6.5px] w-auto" />
                    <span>{activeItem.category.schoolName ?? "MERITWISE School"}</span>
                  </p>
                  <p className="text-[28px] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--mw-ink)]">
                    {activeItem.category.name}
                  </p>
                  <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[360px]">
                    {activeItem.category.description}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
          {activeItem && (
            <div className="mt-4 flex items-center justify-between text-[13.5px] text-[var(--mw-ink-subtle)]">
              <span>{activeItem.category.name}</span>
              <span className="tabular">
                {activeItem.count > 0
                  ? `${activeItem.count} published ${activeItem.count === 1 ? "course" : "courses"}`
                  : "Curriculum in preparation"}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
