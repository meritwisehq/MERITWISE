"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bookmark, Clock, Search, X } from "lucide-react";
import type { CategoryDTO, CourseDTO } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CourseCatalogClientProps {
  courses: readonly CourseDTO[];
  categories: readonly CategoryDTO[];
  isLiveDatabase: boolean;
}

export function CourseCatalogClient({
  courses,
  categories,
  isLiveDatabase,
}: CourseCatalogClientProps) {
  const router = useRouter();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const [level, setLevel] = useState(params.get("level") ?? "all");
  const [sort, setSort] = useState(params.get("sort") ?? "featured");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const updateUrl = (next: { q?: string; category?: string; level?: string; sort?: string }) => {
    const sp = new URLSearchParams();
    const q = next.q ?? query;
    const cat = next.category ?? category;
    const lv = next.level ?? level;
    const s = next.sort ?? sort;
    if (q.trim()) sp.set("q", q.trim());
    if (cat !== "all") sp.set("category", cat);
    if (lv !== "all") sp.set("level", lv);
    if (s !== "featured") sp.set("sort", s);
    const qs = sp.toString();
    router.replace(qs ? `/courses?${qs}` : "/courses", { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = courses.filter((c) => {
      if (category !== "all" && c.categorySlug !== category) return false;
      if (level !== "all" && c.level !== level) return false;
      if (q) {
        const hay = `${c.title} ${c.subtitle} ${c.categoryName} ${c.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "fee-asc") {
      list = [...list].sort((a, b) => a.certificationFeePaise - b.certificationFeePaise);
    } else if (sort === "duration-asc") {
      list = [...list].sort((a, b) => a.totalDurationSeconds - b.totalDurationSeconds);
    } else if (sort === "title") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [courses, query, category, level, sort]);

  const hasFilters = query.trim() !== "" || category !== "all" || level !== "all" || sort !== "featured";

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setLevel("all");
    setSort("featured");
    router.replace("/courses", { scroll: false });
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-8">
      {!isLiveDatabase && (
        <div className="rounded-[16px] border border-[var(--mw-gold)]/40 bg-[var(--mw-gold-soft)] px-4 py-3 text-[13px] text-[var(--mw-ink)]">
          <strong>Development fixtures active:</strong> Live Supabase credentials are not yet
          connected. Displayed courses are isolated sample fixtures with no fabricated ratings or
          enrollment counts.
        </div>
      )}

      {/* Search & filter bar */}
      <div className="mw-surface rounded-[22px] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              updateUrl({ q: e.target.value });
            }}
            placeholder="Search courses, skills, topics…"
            aria-label="Search courses"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            updateUrl({ category: e.target.value });
          }}
          className="md:col-span-3 h-[44px] leading-[44px] px-3 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by level"
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            updateUrl({ level: e.target.value });
          }}
          className="md:col-span-2 h-[44px] leading-[44px] px-3 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
        >
          <option value="all">All levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        <select
          aria-label="Sort courses"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            updateUrl({ sort: e.target.value });
          }}
          className="md:col-span-2 h-[44px] leading-[44px] px-3 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
        >
          <option value="featured">Featured</option>
          <option value="fee-asc">Cert fee: Low to high</option>
          <option value="duration-asc">Shortest first</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      <div className="flex items-center justify-between text-[13px] text-[var(--mw-ink-muted)]">
        <span className="tabular">
          {filtered.length} course{filtered.length === 1 ? "" : "s"} found
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-[var(--mw-deep-gold)] font-medium hover:underline"
          >
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mw-surface rounded-[24px] p-12 text-center space-y-3">
          <h2 className="text-[19px] font-semibold text-[var(--mw-ink)]">
            No matching courses found
          </h2>
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Try broadening your search terms or clearing active filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-semibold"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const isSaved = savedIds.includes(course.id);
            return (
              <article
                key={course.id}
                className="mw-surface rounded-[24px] overflow-hidden flex flex-col hover:border-[var(--mw-gold)]/60 transition-colors"
              >
                <div className="h-36 p-5 flex flex-col justify-between bg-gradient-to-br from-[#F1EDE4] to-[#E6DCC6] dark:from-[#252527] dark:to-[#1B1B1E] border-b border-[var(--mw-border)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#927139] dark:text-[#E8D5A3]">
                      {course.categoryName}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSave(course.id)}
                      aria-label={isSaved ? "Remove from saved" : "Save course"}
                      aria-pressed={isSaved}
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                        isSaved ? "bg-[#101011] text-[#E8D5A3]" : "bg-white/80 text-[#101011]"
                      )}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <h2 className="font-editorial text-[21px] leading-snug text-[var(--mw-ink)]">
                    <Link href={`/course/${course.slug}`} className="hover:underline">
                      {course.title}
                    </Link>
                  </h2>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-[14px] text-[var(--mw-ink-muted)] leading-relaxed flex-1">
                    {course.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {course.skills.slice(0, 3).map((sk) => (
                      <span
                        key={sk}
                        className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-5 pt-4 border-t border-[var(--mw-border)] text-[12.5px] tabular">
                    <span className="inline-flex items-center gap-1.5 text-[var(--mw-ink-subtle)]">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(course.totalDurationSeconds)} · {course.lessonCount} lesson{course.lessonCount === 1 ? "" : "s"}
                    </span>
                    <span className="font-semibold text-[var(--mw-ink)] capitalize">
                      {course.level}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 mt-4">
                    <div>
                      <p className="text-[11px] text-[var(--mw-ink-subtle)]">Self-paced learning</p>
                      <p className="text-[14px] font-semibold text-[var(--mw-success)]">Free (₹0)</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[var(--mw-ink-subtle)]">Optional cert fee</p>
                      <p className="text-[14px] font-semibold tabular text-[var(--mw-ink)]">
                        {formatINR(course.certificationFeePaise)}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/course/${course.slug}`}
                    className="mt-4 min-h-[44px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-semibold flex items-center justify-center hover:opacity-90 transition-opacity"
                  >
                    View course
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
