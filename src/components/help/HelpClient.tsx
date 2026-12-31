"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/lib/data/help-content";
import { cn } from "@/lib/utils";

export function HelpClient() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_ARTICLES.filter((a) => {
      if (cat !== "all" && a.categorySlug !== cat) return false;
      if (!q) return true;
      return (
        a.question.toLowerCase().includes(q) ||
        a.answer.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [query, cat]);

  return (
    <div className="space-y-6">
      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 38 answers (e.g. 90%, refund, QR, streak, PDF)…"
          aria-label="Search help articles"
          className="w-full min-h-[48px] pl-11 pr-4 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCat("all")}
          className={cn(
            "min-h-[38px] px-4 rounded-full text-[13px] font-medium border",
            cat === "all"
              ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
              : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
          )}
        >
          All ({HELP_ARTICLES.length})
        </button>
        {HELP_CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCat(c.slug)}
            className={cn(
              "min-h-[38px] px-4 rounded-full text-[13px] font-medium border",
              cat === c.slug
                ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="mw-surface rounded-[20px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
            No matching help article found.{" "}
            <Link href="/support" className="underline text-[var(--mw-ink)]">
              Create a support ticket
            </Link>
            .
          </div>
        ) : (
          filtered.map((item) => (
            <details
              key={item.slug}
              id={item.slug}
              className="group mw-surface rounded-[20px] p-5"
            >
              <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--mw-deep-gold)]">
                    {item.category}
                  </span>
                  <h2 className="text-[16px] font-semibold text-[var(--mw-ink)] mt-0.5">
                    {item.question}
                  </h2>
                </div>
                <span className="text-xl text-[var(--mw-deep-gold)] leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--mw-ink-muted)] max-w-[68ch]">
                {item.answer}
              </p>
              <div className="mt-3">
                <Link
                  href={`/help/${item.categorySlug}/${item.slug}`}
                  className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] underline underline-offset-4"
                >
                  Open shareable link
                </Link>
              </div>
            </details>
          ))
        )}
      </div>
    </div>
  );
}
