"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import type { PublicPageSection } from "@/lib/content/public-pages";

const QUICK_TASKS = [
  { label: "Paid but locked", query: "paid" },
  { label: "Connection lost in exam", query: "assessment" },
  { label: "Missing certificate", query: "certificate" },
  { label: "Receipt or refund", query: "refund" },
] as const;

export function HelpCentreClient({ sections }: { sections: PublicPageSection[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter(
      (s) => s.heading.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
    );
  }, [sections, query]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="relative max-w-[540px]">
          <Search
            className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for an issue or a task"
            aria-label="Search for an issue or a task"
            className="w-full h-[50px] pl-11 pr-10 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[15px] text-[var(--mw-ink)]"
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

        <div className="flex flex-wrap gap-2">
          {QUICK_TASKS.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setQuery(t.query)}
              className="min-h-[38px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04]"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 px-6 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-center space-y-3">
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            No matching guides. Try a shorter phrase or contact support.
          </p>
          <Link
            href="/help#contact"
            className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium"
          >
            Contact support
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)] max-w-[74ch]">
          {filtered.map((s) => (
            <details key={s.anchor} id={s.anchor} className="scroll-mt-28 py-5 group" open={Boolean(query)}>
              <summary className="cursor-pointer text-[17.5px] font-medium text-[var(--mw-ink)] flex items-center justify-between gap-4">
                <span>{s.heading}</span>
                <ArrowRight
                  className="w-4 h-4 text-[var(--mw-ink-subtle)] group-open:rotate-90 transition-transform shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-[15.5px] leading-[1.68] text-[var(--mw-ink-muted)]">
                {s.body}
              </p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
