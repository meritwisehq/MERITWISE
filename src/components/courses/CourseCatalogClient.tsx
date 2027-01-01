"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Rows3,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { CategoryDTO, CourseDTO, SchoolDTO } from "@/lib/data/catalogue-source";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { CourseArtwork } from "@/components/courses/CourseArtwork";
import { CourseCard } from "@/components/courses/CourseCard";
import { RECENTLY_VIEWED_STORAGE_KEY } from "@/components/courses/RecentlyViewedTracker";
import { formatDuration, formatINR } from "@/lib/format";

interface CourseCatalogClientProps {
  courses: readonly CourseDTO[];
  categories: readonly CategoryDTO[];
  schools?: readonly SchoolDTO[];
  isLiveDatabase: boolean;
}

interface DomainCatalogRailProps {
  category: CategoryDTO;
  items: readonly CourseDTO[];
  index: number;
  savedIds: readonly string[];
  onToggleSave: (courseId: string) => void;
}

function DomainCatalogRail({
  category,
  items,
  index,
  savedIds,
  onToggleSave,
}: DomainCatalogRailProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(items.length > 1);

  const syncScrollButtons = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    syncScrollButtons();
    window.addEventListener("resize", syncScrollButtons);
    return () => window.removeEventListener("resize", syncScrollButtons);
  }, [items.length]);

  const scrollTrack = (direction: "prev" | "next") => {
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
      className="space-y-6 border-t border-[var(--mw-border)] pt-10 first:border-t-0 first:pt-0 scroll-mt-24"
      aria-labelledby={`catalog-domain-${category.slug}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-[640px]">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            {String(index + 1).padStart(2, "0")} · {category.schoolName ?? "MERITWISE School"}
          </p>
          <h2
            id={`catalog-domain-${category.slug}`}
            className="font-editorial text-[32px] sm:text-[42px] leading-[1.06] text-[var(--mw-ink)]"
          >
            {category.name}
          </h2>
          {category.description && (
            <p className="text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)]">
              {category.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-[13px] text-[var(--mw-ink-subtle)] tabular">
            {items.length} {items.length === 1 ? "course" : "courses"}
          </span>

          {items.length > 1 && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollTrack("prev")}
                disabled={!canPrev}
                aria-label={`Scroll ${category.name} courses left`}
                className="w-9 h-9 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[var(--mw-ink)] hover:border-[var(--mw-gold)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack("next")}
                disabled={!canNext}
                aria-label={`Scroll ${category.name} courses right`}
                className="w-9 h-9 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[var(--mw-ink)] hover:border-[var(--mw-gold)] disabled:opacity-35 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={syncScrollButtons}
        className="flex gap-6 sm:gap-7 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 scroll-pl-5 sm:scroll-pl-8 lg:scroll-pl-12"
      >
        {items.map((course) => (
          <div
            key={course.id}
            className="shrink-0 w-[84vw] sm:w-[60vw] md:w-[46%] lg:w-[36%] max-w-[460px] snap-start"
          >
            <CourseCard
              course={course}
              isSaved={savedIds.includes(course.id)}
              onToggleSave={onToggleSave}
              headingAs="h3"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function CourseCatalogClient({
  courses,
  categories,
  schools = [],
}: CourseCatalogClientProps) {
  const router = useRouter();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [school, setSchool] = useState(params.get("school") ?? "all");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const [level, setLevel] = useState(params.get("level") ?? "all");
  const [language, setLanguage] = useState(params.get("language") ?? "all");
  const [sort, setSort] = useState(params.get("sort") ?? "featured");
  const [viewMode, setViewMode] = useState<"grid" | "domain">("domain");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [shuffledCourses, setShuffledCourses] = useState<readonly CourseDTO[]>(courses);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Shuffle "All courses" client-side on mount to avoid SSR hydration mismatches
  useEffect(() => {
    const copy = [...courses];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i]!;
      copy[i] = copy[j]!;
      copy[j] = tmp;
    }
    setShuffledCourses(copy);
  }, [courses]);

  // Keep filter state synchronized when navigating between /courses?category=... links
  useEffect(() => {
    setQuery(params.get("q") ?? "");
    setSchool(params.get("school") ?? "all");
    setCategory(params.get("category") ?? "all");
    setLevel(params.get("level") ?? "all");
    setLanguage(params.get("language") ?? "all");
    setSort(params.get("sort") ?? "featured");
  }, [params]);

  // Quick focus with "/" on the catalogue search bar (Esc clears)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable === true
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setRecentSlugs(parsed.filter((item): item is string => typeof item === "string"));
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const clearRecent = () => {
    setRecentSlugs([]);
    try {
      window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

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
    () => Array.from(new Set(courses.map((c) => c.language).filter(Boolean))),
    [courses]
  );

  const levels = useMemo(
    () => Array.from(new Set(courses.map((c) => c.level).filter(Boolean))),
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
        const hay = `${c.courseCode ?? ""} ${c.title} ${c.shortDescription ?? ""} ${c.subtitle} ${c.schoolName ?? ""} ${c.categoryName} ${c.skills.join(" ")} ${c.toolsTechnologies.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "fee-asc") {
      list = [...list].sort(
        (a, b) =>
          (a.sellingPricePaise ?? Number.MAX_SAFE_INTEGER) -
          (b.sellingPricePaise ?? Number.MAX_SAFE_INTEGER)
      );
    } else if (sort === "duration-asc") {
      list = [...list].sort((a, b) => a.totalDurationSeconds - b.totalDurationSeconds);
    } else if (sort === "title") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [courses, query, school, category, level, language, sort]);

  const recentlyViewedCourses = useMemo(() => {
    if (recentSlugs.length === 0) return [];
    const bySlug = new Map(courses.map((c) => [c.slug, c]));
    return recentSlugs
      .map((slug) => bySlug.get(slug))
      .filter((c): c is CourseDTO => Boolean(c))
      .slice(0, 3);
  }, [courses, recentSlugs]);

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ label: string; clear: () => void }> = [];
    if (school !== "all") {
      const name = schools.find((s) => s.id === school)?.displayCategory ?? "School";
      chips.push({
        label: name,
        clear: () => {
          setSchool("all");
          updateUrl({ school: "all" });
        },
      });
    }
    if (category !== "all") {
      const name = categories.find((c) => c.slug === category)?.name ?? category;
      chips.push({
        label: name,
        clear: () => {
          setCategory("all");
          updateUrl({ category: "all" });
        },
      });
    }
    if (level !== "all") {
      chips.push({
        label: level.replace(/_/g, " "),
        clear: () => {
          setLevel("all");
          updateUrl({ level: "all" });
        },
      });
    }
    if (language !== "all") {
      chips.push({
        label: language,
        clear: () => {
          setLanguage("all");
          updateUrl({ language: "all" });
        },
      });
    }
    if (sort !== "featured") {
      const label =
        sort === "fee-asc"
          ? "Price: Low to high"
          : sort === "duration-asc"
            ? "Shortest first"
            : "Title A–Z";
      chips.push({
        label,
        clear: () => {
          setSort("featured");
          updateUrl({ sort: "featured" });
        },
      });
    }
    return chips;
  }, [school, category, level, language, sort, schools, categories]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeFilterCount = activeFilterChips.length;
  const hasFilters = query.trim() !== "" || activeFilterCount > 0;
  const showFilterButton =
    courses.length > 1 || schools.length > 1 || categories.length > 1 || levels.length > 1 || languages.length > 1;

  const clearFilters = () => {
    setQuery("");
    setSchool("all");
    setCategory("all");
    setLevel("all");
    setLanguage("all");
    setSort("featured");
    router.replace("/courses", { scroll: false });
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filterControls = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {schools.length > 1 && (
        <label className="space-y-1.5 block">
          <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">School</span>
          <select
            value={school}
            onChange={(e) => {
              setSchool(e.target.value);
              updateUrl({ school: e.target.value });
            }}
            className="w-full h-[46px] px-3.5 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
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

      {categories.length > 1 && (
        <label className="space-y-1.5 block">
          <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Discipline</span>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              updateUrl({ category: e.target.value });
            }}
            className="w-full h-[46px] px-3.5 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
          >
            <option value="all">All disciplines</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {levels.length > 1 && (
        <label className="space-y-1.5 block">
          <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">
            Experience level
          </span>
          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              updateUrl({ level: e.target.value });
            }}
            className="w-full h-[46px] px-3.5 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
          >
            <option value="all">All levels</option>
            <option value="beginner_to_advanced">Beginner to Advanced</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
      )}

      {languages.length > 1 && (
        <label className="space-y-1.5 block">
          <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Language</span>
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              updateUrl({ language: e.target.value });
            }}
            className="w-full h-[46px] px-3.5 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
          >
            <option value="all">All languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="space-y-1.5 block">
        <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">Sort by</span>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            updateUrl({ sort: e.target.value });
          }}
          className="w-full h-[46px] px-3.5 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px] text-[var(--mw-ink)]"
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
    <div className="space-y-12">
      {/* Integrated Search & Filter Toolbar */}
      <div className="space-y-4">
        <div className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] px-4 sm:px-5 py-2 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-[18px] h-[18px] text-[var(--mw-ink-subtle)] absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.65}
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateUrl({ q: e.target.value });
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query.length > 0) {
                  e.preventDefault();
                  setQuery("");
                  updateUrl({ q: "" });
                }
              }}
              placeholder="Search by course, discipline, skill, or tool…"
              aria-label="Search courses"
              className="w-full h-[48px] pl-8 pr-3 bg-transparent text-[15.5px] sm:text-[16px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none"
            />
          </div>

          {categories.length > 1 && (
            <div
              className="hidden sm:inline-flex items-center p-1 rounded-full border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/70 shrink-0"
              role="group"
              aria-label="Course view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                title="Grid view"
                className={`inline-flex items-center gap-1.5 h-[32px] px-3 rounded-full text-[12.5px] font-medium transition-colors ${
                  viewMode === "grid"
                    ? "bg-[var(--mw-surface)] text-[var(--mw-ink)] shadow-sm"
                    : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("domain")}
                aria-pressed={viewMode === "domain"}
                title="Group by domain"
                className={`inline-flex items-center gap-1.5 h-[32px] px-3 rounded-full text-[12.5px] font-medium transition-colors ${
                  viewMode === "domain"
                    ? "bg-[var(--mw-surface)] text-[var(--mw-ink)] shadow-sm"
                    : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" />
                By domain
              </button>
            </div>
          )}

          {showFilterButton && (
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              className="inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04] transition-colors shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="tabular text-[12px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                  ({activeFilterCount})
                </span>
              )}
            </button>
          )}
        </div>

        {filtersOpen && showFilterButton && (
          <div className="hidden md:block mw-glass rounded-[20px] p-6 space-y-4">
            {filterControls}
            {hasFilters && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                >
                  <X className="w-3.5 h-3.5" /> Clear filters
                </button>
              </div>
            )}
          </div>
        )}

        <AdaptiveSheet
          open={filtersOpen && showFilterButton}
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
                  Clear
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

        {/* Active count + chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[var(--mw-ink-subtle)] px-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular">
              {filtered.length} {filtered.length === 1 ? "course" : "courses"}
            </span>
            {activeFilterChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[12.5px] text-[var(--mw-ink)] hover:border-[var(--mw-ink)] transition-colors capitalize"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            ))}
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-[var(--mw-ink)] font-medium hover:opacity-70"
            >
              <X className="w-3.5 h-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results — Adaptive Layout Based on Course Count */}
      {courses.length === 0 ? (
        <div className="py-16 border-t border-[var(--mw-border)] space-y-10">
          <div className="max-w-[560px] space-y-3">
            <h2 className="font-editorial text-[32px] sm:text-[38px] leading-[1.1] text-[var(--mw-ink)]">
              Courses are in preparation.
            </h2>
            <p className="text-[16px] leading-[1.65] text-[var(--mw-ink-muted)]">
              Published courses will appear here dynamically as soon as curriculum materials are
              finalized and open for enrolment.
            </p>
          </div>
          {schools.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {schools.map((s) => (
                <div
                  key={s.id}
                  className="p-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] space-y-2"
                >
                  <p className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {s.displayCategory}
                  </p>
                  <h3 className="text-[19px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                    {s.name}
                  </h3>
                  <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center space-y-5 border-t border-[var(--mw-border)]">
          <div className="space-y-2">
            <h2 className="font-editorial text-[32px] text-[var(--mw-ink)]">No courses found.</h2>
            <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
              Try another keyword, pick a domain below, or request a program.
            </p>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory(cat.slug);
                    updateUrl({ q: "", category: cat.slug });
                  }}
                  className="px-4 py-2 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13px] font-medium text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={clearFilters}
              className="h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium hover:opacity-90 transition-opacity"
            >
              Clear filters
            </button>
            <Link
              href="/contact"
              className="text-[14.5px] font-medium text-[var(--mw-ink)] underline underline-offset-4 hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
            >
              Request a course
            </Link>
          </div>
        </div>
      ) : viewMode === "domain" ? (
        <div className="space-y-14">
          {categories
            .map((cat) => ({
              cat,
              items: filtered.filter((c) => c.categorySlug === cat.slug),
            }))
            .filter((g) => g.items.length > 0)
            .map(({ cat, items }, idx) => (
              <DomainCatalogRail
                key={cat.slug}
                category={cat}
                items={items}
                index={idx}
                savedIds={savedIds}
                onToggleSave={toggleSave}
              />
            ))}
        </div>
      ) : filtered.length === 1 ? (
        /* Single-course editorial featured horizontal layout — avoids empty grid columns */
        <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-[26px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
          <Link
            href={`/course/${filtered[0]!.slug}`}
            className="lg:col-span-7 block overflow-hidden"
            aria-label={`View course: ${filtered[0]!.title}`}
          >
            <CourseArtwork
              src={filtered[0]!.coverImage}
              alt={filtered[0]!.title}
              categoryName={filtered[0]!.categoryName}
              courseCode={filtered[0]!.courseCode}
              className="h-full"
              imageClassName="group-hover:scale-[1.03]"
              priority
            />
          </Link>
          <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                  {filtered[0]!.categoryName}
                </span>
                <span className="text-[var(--mw-ink-subtle)] tabular">
                  {filtered[0]!.difficultyLabel}
                </span>
              </div>
              <h2 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.03em] leading-[1.12] text-[var(--mw-ink)]">
                {filtered[0]!.title}
              </h2>
              <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[var(--mw-ink-muted)] line-clamp-4">
                {filtered[0]!.shortDescription ?? filtered[0]!.subtitle}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
                {filtered[0]!.stats.modulesCount > 0 && (
                  <span>
                    {filtered[0]!.stats.modulesCount}{" "}
                    {filtered[0]!.stats.modulesCount === 1 ? "module" : "modules"}
                  </span>
                )}
                {filtered[0]!.totalDurationSeconds > 0 && (
                  <span>{formatDuration(filtered[0]!.totalDurationSeconds)}</span>
                )}
                <span>{filtered[0]!.language}</span>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">All-inclusive course fee</p>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[24px] font-semibold tabular text-[var(--mw-ink)]">
                    {filtered[0]!.status === "coming_soon"
                      ? "Coming soon"
                      : filtered[0]!.sellingPricePaise !== null &&
                          filtered[0]!.sellingPricePaise > 0
                        ? formatINR(filtered[0]!.sellingPricePaise)
                        : "Pricing TBA"}
                  </span>
                  {filtered[0]!.originalPricePaise !== null &&
                    filtered[0]!.sellingPricePaise !== null &&
                    filtered[0]!.originalPricePaise > filtered[0]!.sellingPricePaise && (
                      <span className="text-[14px] tabular text-[var(--mw-ink-subtle)] line-through">
                        {formatINR(filtered[0]!.originalPricePaise)}
                      </span>
                    )}
                </div>
              </div>
              <Link
                href={`/course/${filtered[0]!.slug}`}
                className="h-[50px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <span>View course</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </article>
      ) : filtered.length === 2 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isSaved={savedIds.includes(course.id)}
              onToggleSave={toggleSave}
              headingAs="h2"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isSaved={savedIds.includes(course.id)}
              onToggleSave={toggleSave}
              headingAs="h2"
            />
          ))}
        </div>
      )}

      {/* Recently viewed — shown only when genuine local viewing history exists */}
      {recentlyViewedCourses.length > 0 && (
        <section
          className="pt-12 border-t border-[var(--mw-border)] space-y-6"
          aria-labelledby="recently-viewed-heading"
        >
          <div className="flex items-end justify-between gap-4">
            <h2
              id="recently-viewed-heading"
              className="text-[22px] sm:text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]"
            >
              Recently viewed
            </h2>
            <button
              type="button"
              onClick={clearRecent}
              className="text-[13.5px] font-medium text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)] transition-colors"
            >
              Clear history
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentlyViewedCourses.map((course) => (
              <CourseCard key={`recent-${course.id}`} course={course} headingAs="h3" />
            ))}
          </div>
        </section>
      )}

      {/* All courses — randomly ordered grid, no horizontal scroller */}
      {shuffledCourses.length > 0 && (
        <section
          className="pt-12 border-t border-[var(--mw-border)] space-y-6"
          aria-labelledby="all-courses-heading"
        >
          <div className="flex items-end justify-between gap-4">
            <h2
              id="all-courses-heading"
              className="text-[22px] sm:text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]"
            >
              All courses
            </h2>
            <span className="text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
              {shuffledCourses.length} {shuffledCourses.length === 1 ? "course" : "courses"}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
            {shuffledCourses.map((course) => (
              <CourseCard
                key={`all-${course.id}`}
                course={course}
                isSaved={savedIds.includes(course.id)}
                onToggleSave={toggleSave}
                headingAs="h3"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
