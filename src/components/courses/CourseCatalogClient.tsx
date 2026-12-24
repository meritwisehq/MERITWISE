"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bookmark, Search, SlidersHorizontal, X, ArrowUpRight } from "lucide-react";
import type { CategoryDTO, CourseDTO, SchoolDTO } from "@/lib/data/catalogue-source";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { formatDuration, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CourseCatalogClientProps {
  courses: readonly CourseDTO[];
  categories: readonly CategoryDTO[];
  schools?: readonly SchoolDTO[];
  isLiveDatabase: boolean;
  initialSavedIds?: string[];
  isSignedIn?: boolean;
}

export function CourseCatalogClient({
  courses,
  categories,
  schools = [],
  initialSavedIds = [],
  isSignedIn = false,
}: CourseCatalogClientProps) {
  const router = useRouter();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [school, setSchool] = useState(params.get("school") ?? "all");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const [level, setLevel] = useState(params.get("level") ?? "all");
  const [language, setLanguage] = useState(params.get("language") ?? "all");
  const [sort, setSort] = useState(params.get("sort") ?? "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(initialSavedIds);
  const [savingId, setSavingId] = useState<string | null>(null);

  const updateUrl = (next: {
    q?: string;
    school?: string;
    category?: string;
    level?: string;
    language?: string;
    sort?: string;
  }) => {
    const sp = new URLSearchParams();
    const q = next.q ?? query;
    const sc = next.school ?? school;
    const cat = next.category ?? category;
    const lv = next.level ?? level;
    const lang = next.language ?? language;
    const s = next.sort ?? sort;
    if (q.trim()) sp.set("q", q.trim());
    if (sc !== "all") sp.set("school", sc);
    if (cat !== "all") sp.set("category", cat);
    if (lv !== "all") sp.set("level", lv);
    if (lang !== "all") sp.set("language", lang);
    if (s !== "featured") sp.set("sort", s);
    const qs = sp.toString();
    router.replace(qs ? `/courses?${qs}` : "/courses", { scroll: false });
  };

  const languages = useMemo(
    () => Array.from(new Set(courses.map((c) => c.language))),
    [courses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = courses.filter((c) => {
      if (school !== "all" && c.schoolId !== school) return false;
      if (category !== "all" && c.categorySlug !== category) return false;
      if (level !== "all" && c.level !== level) return false;
      if (language !== "all" && c.language !== language) return false;
      if (q) {
        const hay = `${c.courseCode ?? ""} ${c.title} ${c.shortDescription ?? ""} ${c.subtitle} ${c.schoolName ?? ""} ${c.categoryName} ${c.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "fee-asc") {
      list = [...list].sort(
        (a, b) => (a.sellingPricePaise ?? Number.MAX_SAFE_INTEGER) - (b.sellingPricePaise ?? Number.MAX_SAFE_INTEGER)
      );
    } else if (sort === "duration-asc") {
      list = [...list].sort((a, b) => a.totalDurationSeconds - b.totalDurationSeconds);
    } else if (sort === "title") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [courses, query, school, category, level, language, sort]);

  const activeFilterCount =
    (school !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (level !== "all" ? 1 : 0) +
    (language !== "all" ? 1 : 0) +
    (sort !== "featured" ? 1 : 0);
  const hasFilters = query.trim() !== "" || activeFilterCount > 0;

  const clearFilters = () => {
    setQuery("");
    setSchool("all");
    setCategory("all");
    setLevel("all");
    setLanguage("all");
    setSort("featured");
    router.replace("/courses", { scroll: false });
  };

  const toggleSave = async (id: string) => {
    if (!isSignedIn) {
      router.push(`/login?next=${encodeURIComponent("/courses")}`);
      return;
    }
    if (savingId === id) return;
    const currentlySaved = savedIds.includes(id);
    setSavingId(id);
    setSavedIds((prev) => (currentlySaved ? prev.filter((x) => x !== id) : [...prev, id]));
    try {
      const res = await fetch("/api/wishlists", {
        method: currentlySaved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: id }),
      });
      if (!res.ok) {
        setSavedIds((prev) => (currentlySaved ? [...prev, id] : prev.filter((x) => x !== id)));
      }
    } catch {
      setSavedIds((prev) => (currentlySaved ? [...prev, id] : prev.filter((x) => x !== id)));
    } finally {
      setSavingId(null);
    }
  };

  const filterControls = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {schools.length > 0 && (
        <label className="space-y-1.5 block">
          <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">School</span>
          <select
            value={school}
            onChange={(e) => {
              setSchool(e.target.value);
              updateUrl({ school: e.target.value });
            }}
            className="w-full h-[44px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
          >
            <option value="all">All schools</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.displayCategory}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="space-y-1.5 block">
        <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Category</span>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            updateUrl({ category: e.target.value });
          }}
          className="w-full h-[44px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1.5 block">
        <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Difficulty</span>
        <select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            updateUrl({ level: e.target.value });
          }}
          className="w-full h-[44px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
        >
          <option value="all">All levels</option>
          <option value="beginner_to_advanced">Beginner to Advanced</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </label>

      <label className="space-y-1.5 block">
        <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Language</span>
        <select
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            updateUrl({ language: e.target.value });
          }}
          className="w-full h-[44px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
        >
          <option value="all">All languages</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1.5 block">
        <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Sort by</span>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            updateUrl({ sort: e.target.value });
          }}
          className="w-full h-[44px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
        >
          <option value="featured">Featured</option>
          <option value="fee-asc">Price: Low to high</option>
          <option value="duration-asc">Shortest first</option>
          <option value="title">Title A–Z</option>
        </select>
      </label>
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-4 border-b border-[var(--mw-border)]">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-[var(--mw-ink-subtle)] absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateUrl({ q: e.target.value });
              }}
              placeholder="Search courses, schools, or skills…"
              aria-label="Search courses"
              className="w-full min-h-[48px] pl-9 pr-10 bg-transparent text-[17px] sm:text-[19px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none"
            />
            {query.trim() !== "" && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  updateUrl({ q: "" });
                }}
                aria-label="Clear search"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.06] absolute right-1 top-1/2 -translate-y-1/2 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className={cn(
              "inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full border text-[14px] font-medium transition-colors shrink-0",
              filtersOpen
                ? "border-[var(--mw-ink)] bg-[var(--mw-ink)] text-[var(--mw-bg)]"
                : "border-[var(--mw-border-strong)] text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04]"
            )}
          >
            <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span
                className={cn(
                  "tabular text-[12px]",
                  filtersOpen ? "text-[var(--mw-champagne)]" : "text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]"
                )}
              >
                ({activeFilterCount})
              </span>
            )}
          </button>
        </div>

        {/* Quick one-click category pills */}
        {categories.length > 0 && (
          <div
            role="tablist"
            aria-label="Quick category filter"
            className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === "all"}
              onClick={() => {
                setCategory("all");
                updateUrl({ category: "all" });
              }}
              className={cn(
                "px-4 min-h-[36px] rounded-full text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-all border",
                category === "all"
                  ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-[var(--mw-ink)]"
                  : "bg-[var(--mw-surface)] text-[var(--mw-ink-muted)] border-[var(--mw-border)] hover:text-[var(--mw-ink)] hover:border-[var(--mw-border-strong)]"
              )}
            >
              All disciplines
            </button>
            {categories.map((cat) => {
              const active = category === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    const next = active ? "all" : cat.slug;
                    setCategory(next);
                    updateUrl({ category: next });
                  }}
                  className={cn(
                    "px-4 min-h-[36px] rounded-full text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-all border",
                    active
                      ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-[var(--mw-ink)]"
                      : "bg-[var(--mw-surface)] text-[var(--mw-ink-muted)] border-[var(--mw-border)] hover:text-[var(--mw-ink)] hover:border-[var(--mw-border-strong)]"
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}

        {filtersOpen && (
          <div className="hidden md:block mw-glass rounded-[18px] p-6 space-y-4">
            {filterControls}
            {hasFilters && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                >
                  <X className="w-3.5 h-3.5" /> Reset all
                </button>
              </div>
            )}
          </div>
        )}

        <AdaptiveSheet
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          title="Filter courses"
          className="md:hidden"
        >
          <div className="space-y-6 pb-4">
            {filterControls}
            <div className="flex items-center gap-3 pt-2">
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex-1 min-h-[46px] rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium text-[var(--mw-ink)]"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex-1 min-h-[46px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
              >
                Show {filtered.length}
              </button>
            </div>
          </div>
        </AdaptiveSheet>

        <div className="flex items-center justify-between text-[13.5px] text-[var(--mw-ink-subtle)]">
          <span className="tabular">
            {filtered.length} {filtered.length === 1 ? "course" : "courses"}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-[var(--mw-ink)] font-medium hover:opacity-70"
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="py-16 border-t border-[var(--mw-border)] space-y-10">
          <div className="max-w-[560px] space-y-3">
            <h2 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
              Courses are currently in preparation.
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)]">
              Programs appear here dynamically as soon as they are published from our academic
              catalogue.
            </p>
          </div>
          {schools.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {schools.map((s) => (
                <div
                  key={s.id}
                  className="p-6 rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] space-y-2"
                >
                  <p className="text-[12px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {s.displayCategory}
                  </p>
                  <h3 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                    {s.name}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[var(--mw-ink-muted)]">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center space-y-4 border-t border-[var(--mw-border)]">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
            No courses match your search
          </h2>
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            Try different keywords or clear your active filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-2 min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {filtered.map((course) => {
            const isSaved = savedIds.includes(course.id);
            return (
              <article key={course.id} className="group flex flex-col">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] bg-[var(--mw-bg-alt)] border border-[var(--mw-border)]">
                  <Link href={`/course/${course.slug}`} className="block w-full h-full">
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
                        <span className="text-[13.5px] text-[var(--mw-ink-subtle)]">
                          {course.categoryName}
                        </span>
                      </div>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSave(course.id)}
                    aria-label={isSaved ? "Remove from saved" : "Save course"}
                    aria-pressed={isSaved}
                    className={cn(
                      "absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors backdrop-blur-md",
                      isSaved
                        ? "bg-[#111111] text-[#E8D5A3]"
                        : "bg-white/80 text-[#111111] hover:bg-white"
                    )}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="pt-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[13px] text-[var(--mw-ink-subtle)] mb-2 gap-2">
                    <span className="truncate">{course.categoryName}</span>
                    <span className="tabular shrink-0">
                      {course.difficultyLabel}
                      {course.totalDurationSeconds > 0
                        ? ` · ${formatDuration(course.totalDurationSeconds)}`
                        : ""}
                    </span>
                  </div>

                  <h2 className="text-[22px] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--mw-ink)]">
                    <Link
                      href={`/course/${course.slug}`}
                      className="inline-flex items-start gap-1.5 group-hover:opacity-80 transition-opacity"
                    >
                      <span>{course.title}</span>
                      <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-70 group-hover:translate-x-0" />
                    </Link>
                  </h2>

                  <p className="mt-2 text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)] flex-1 line-clamp-3">
                    {course.shortDescription ?? course.subtitle}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[var(--mw-border)] flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-[var(--mw-ink)]">
                      {course.status === "coming_soon"
                        ? "Coming Soon"
                        : course.sellingPricePaise !== null
                          ? formatINR(course.sellingPricePaise)
                          : "Pricing TBA"}
                    </span>
                    <span className="text-[var(--mw-ink-subtle)] tabular">
                      {course.stats.modulesCount > 0
                        ? `${course.stats.modulesCount} modules`
                        : "Self-paced"}
                    </span>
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
