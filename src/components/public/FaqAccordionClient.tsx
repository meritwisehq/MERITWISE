"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import type { PublicPageSection } from "@/lib/content/public-pages";

const SYNONYMS: Record<string, string[]> = {
  "money deducted": ["debited", "payment", "pending", "failed", "refund"],
  "double debit": ["twice", "duplicate", "refund"],
  marks: ["score", "pass", "threshold", "result"],
  slides: ["pdf", "notes", "materials", "download"],
  locked: ["access", "cannot open", "pending", "enrol"],
  "name correction": ["spelling", "certificate", "replace", "error"],
};

export function FaqAccordionClient({ sections }: { sections: PublicPageSection[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const s of sections) {
      if (s.category) set.add(s.category);
    }
    return ["All", ...Array.from(set)];
  }, [sections]);

  const expandedTerms = useMemo(() => {
    const raw = query.trim().toLowerCase();
    if (!raw) return [];
    const terms = [raw];
    for (const [k, vals] of Object.entries(SYNONYMS)) {
      if (raw.includes(k) || k.includes(raw)) terms.push(...vals);
    }
    return terms;
  }, [query]);

  const filtered = useMemo(() => {
    return sections.filter((s) => {
      if (activeCategory !== "All" && s.category !== activeCategory) return false;
      if (expandedTerms.length === 0) return true;
      const hay = `${s.heading} ${s.body} ${s.category ?? ""}`.toLowerCase();
      return expandedTerms.some((t) => hay.includes(t));
    });
  }, [sections, activeCategory, expandedTerms]);

  const grouped = useMemo(() => {
    const map = new Map<string, PublicPageSection[]>();
    for (const s of filtered) {
      const cat = s.category ?? "General";
      const list = map.get(cat) ?? [];
      list.push(s);
      map.set(cat, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-[460px]">
          <Search
            className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions and answers"
            aria-label="Search questions and answers"
            className="w-full h-[48px] pl-11 pr-10 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[15px] text-[var(--mw-ink)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-[13.5px] text-[var(--mw-ink-subtle)] tabular" aria-live="polite">
          {filtered.length} of {sections.length} answers
        </p>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            aria-pressed={activeCategory === cat}
            className={`min-h-[38px] px-4 rounded-full text-[13.5px] font-medium border transition-colors ${
              activeCategory === cat
                ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
            }`}
          >
            {cat}
          </button>
        ))}
        {(query || activeCategory !== "All") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory("All");
            }}
            className="min-h-[38px] px-3 text-[13px] underline text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
          >
            Clear filters
          </button>
        )}
      </div>

      {grouped.length === 0 ? (
        <div className="py-12 px-6 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-center space-y-3">
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            No answer found. Clear the filters or ask us a question.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("All");
              }}
              className="min-h-[42px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium"
            >
              Clear filters
            </button>
            <Link
              href="/help#contact"
              className="min-h-[42px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium inline-flex items-center"
            >
              Contact us
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-12 max-w-[74ch]">
          {grouped.map(([cat, items]) => (
            <section key={cat} className="space-y-3">
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                {cat}
              </h2>
              <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
                {items.map((item) => (
                  <details key={item.anchor} id={item.anchor} className="scroll-mt-28 py-4 group">
                    <summary className="cursor-pointer text-[16.5px] font-medium text-[var(--mw-ink)] flex items-start justify-between gap-4 min-h-[32px]">
                      <span>{item.heading}</span>
                      <span
                        className="text-[var(--mw-ink-subtle)] text-[18px] leading-none mt-0.5 shrink-0 group-open:rotate-45 transition-transform"
                        aria-hidden="true"
                      >
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-[15.5px] leading-[1.68] text-[var(--mw-ink-muted)] max-w-[66ch]">
                      {item.body}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
