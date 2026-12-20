"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Search, ShieldCheck } from "lucide-react";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { RECENTLY_VIEWED_STORAGE_KEY } from "@/components/courses/RecentlyViewedTracker";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CommandItem {
  label: string;
  group: string;
  href: string;
  slug?: string;
  pricePaise?: number | null;
  isRecent?: boolean;
}

const STATIC_ITEMS: readonly CommandItem[] = [
  { label: "Courses", group: "Explore", href: "/courses" },
  { label: "How it works", group: "Explore", href: "/how-it-works" },
  { label: "Certification", group: "Explore", href: "/certification" },
  { label: "Verify a certificate", group: "Explore", href: "/verify" },
  { label: "About MERITWISE", group: "Explore", href: "/about" },
  { label: "Dashboard", group: "Account", href: "/dashboard" },
  { label: "My learning", group: "Account", href: "/my-learning" },
  { label: "Certificate wallet", group: "Account", href: "/certificates" },
  { label: "Learning history", group: "Account", href: "/history" },
  { label: "Purchases & receipts", group: "Account", href: "/purchases" },
  { label: "Assessments", group: "Account", href: "/assessments" },
  { label: "Help Centre & FAQs", group: "Support", href: "/help#faq" },
  { label: "Contact support", group: "Support", href: "/help#contact" },
  { label: "Report fraud", group: "Support", href: "/help#report-fraud" },
  { label: "Grievance redressal", group: "Support", href: "/help#grievance" },
  { label: "Terms & Legal Centre", group: "Legal", href: "/terms#legal-information" },
  { label: "Privacy & Cookies", group: "Legal", href: "/privacy" },
  { label: "Refund Policy", group: "Legal", href: "/refund-policy" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState<CommandItem[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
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

    if (courses.length > 0) return;
    fetch("/api/courses")
      .then((r) => r.json())
      .then(
        (json: {
          ok?: boolean;
          data?: Array<{
            title: string;
            slug: string;
            categoryName?: string;
            sellingPricePaise?: number | null;
          }>;
        }) => {
          if (json.ok && Array.isArray(json.data)) {
            setCourses(
              json.data.map((c) => ({
                label: c.title,
                group: c.categoryName || "Course",
                href: `/course/${c.slug}`,
                slug: c.slug,
                pricePaise: c.sellingPricePaise ?? null,
              }))
            );
          }
        }
      )
      .catch(() => {
        // Ignore network errors gracefully
      });
  }, [open, courses.length]);

  const trimmed = query.trim();
  const looksLikeCredential = /^MW-[A-Z0-9-]{4,}$/i.test(trimmed);

  const filtered = useMemo(() => {
    const q = trimmed.toLowerCase();
    if (!q) {
      const recentCourses = recentSlugs
        .map((slug) => courses.find((c) => c.slug === slug))
        .filter((c): c is CommandItem => Boolean(c))
        .slice(0, 3)
        .map((c) => ({ ...c, isRecent: true, group: "Recently viewed" }));
      const recentSet = new Set(recentCourses.map((c) => c.href));
      const restCourses = courses.filter((c) => !recentSet.has(c.href));
      return [...recentCourses, ...restCourses, ...STATIC_ITEMS];
    }
    return [...courses, ...STATIC_ITEMS].filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [trimmed, courses, recentSlugs]);

  const go = (href: string) => {
    router.push(href);
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0 && !looksLikeCredential) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (looksLikeCredential && activeIndex === 0) {
        go(`/verify/${encodeURIComponent(trimmed.toUpperCase())}`);
      } else if (filtered[activeIndex]) {
        go(filtered[activeIndex]!.href);
      }
    }
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title="Search MERITWISE"
      description="Search courses, help topics, pages, or paste a Credential ID to verify."
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search courses, skills, help, or paste Credential ID…"
          autoFocus
          className="w-full min-h-[48px] pl-10 pr-4 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
        />
      </div>

      <ul className="space-y-1 max-h-[52svh] overflow-y-auto" role="listbox">
        {looksLikeCredential && (
          <li role="option" aria-selected={activeIndex === 0}>
            <button
              type="button"
              onClick={() => go(`/verify/${encodeURIComponent(trimmed.toUpperCase())}`)}
              className="w-full min-h-[46px] px-3.5 rounded-[12px] flex items-center justify-between gap-2 text-left text-[14px] bg-[var(--mw-gold-soft)]"
            >
              <span className="inline-flex items-center gap-2 font-mono font-medium text-[var(--mw-ink)]">
                <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)]" />
                Verify {trimmed.toUpperCase()}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--mw-ink)]" />
            </button>
          </li>
        )}

        {filtered.length === 0 && !looksLikeCredential ? (
          <li className="py-10 text-center text-[14px] text-[var(--mw-ink-muted)]">
            No matching courses or pages for “{query}”.
          </li>
        ) : (
          filtered.map((item, idx) => (
            <li key={`${item.group}-${item.href}`} role="option" aria-selected={activeIndex === idx}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => go(item.href)}
                className={cn(
                  "w-full min-h-[46px] px-3.5 rounded-[12px] flex items-center justify-between gap-3 text-left text-[14px] transition-colors",
                  activeIndex === idx
                    ? "bg-[var(--mw-gold-soft)]"
                    : "hover:bg-[var(--mw-ink)]/[0.04] dark:hover:bg-white/[0.06]"
                )}
              >
                <span className="inline-flex items-center gap-2 font-medium text-[var(--mw-ink)] truncate">
                  {item.isRecent && (
                    <Clock className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="inline-flex items-center gap-2.5 text-[12px] text-[var(--mw-ink-subtle)] shrink-0">
                  {typeof item.pricePaise === "number" && item.pricePaise > 0 && (
                    <span className="font-medium tabular text-[var(--mw-ink)]">
                      {formatINR(item.pricePaise)}
                    </span>
                  )}
                  <span className="uppercase tracking-wider text-[10.5px]">{item.group}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </AdaptiveSheet>
  );
}
