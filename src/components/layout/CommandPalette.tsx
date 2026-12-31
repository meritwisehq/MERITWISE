"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Clock, Copy, Moon, Search, ShieldCheck, Sun, X } from "lucide-react";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { RECENTLY_VIEWED_STORAGE_KEY } from "@/components/courses/RecentlyViewedTracker";
import { useTheme } from "./ThemeProvider";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  group: string;
  href?: string;
  action?: "toggle-theme" | "copy-link";
  slug?: string;
  pricePaise?: number | null;
  isRecent?: boolean;
  keywords?: string;
}

const STATIC_ITEMS: readonly CommandItem[] = [
  { id: "nav-courses", label: "Courses", group: "Explore", href: "/courses" },
  {
    id: "nav-journal",
    label: "MERITWISE Journal",
    group: "Explore",
    href: "/blog",
    keywords: "blog articles essays magazine news",
  },
  { id: "nav-how", label: "How it works", group: "Explore", href: "/how-it-works" },
  { id: "nav-cert", label: "Certification", group: "Explore", href: "/certification" },
  { id: "nav-verify", label: "Verify a certificate", group: "Explore", href: "/verify", keywords: "credential id check" },
  { id: "nav-about", label: "About MERITWISE", group: "Explore", href: "/about" },
  { id: "acc-dashboard", label: "Dashboard", group: "Account", href: "/dashboard" },
  { id: "acc-learning", label: "My learning", group: "Account", href: "/my-learning" },
  { id: "acc-certs", label: "Certificate wallet", group: "Account", href: "/certificates" },
  { id: "acc-history", label: "Learning history", group: "Account", href: "/history" },
  { id: "acc-purchases", label: "Purchases & receipts", group: "Account", href: "/purchases" },
  { id: "acc-assessments", label: "Assessments", group: "Account", href: "/assessments" },
  { id: "sup-help", label: "Help Centre", group: "Support", href: "/help", keywords: "support" },
  { id: "sup-faq", label: "FAQs", group: "Support", href: "/faq", keywords: "questions answers help" },
  { id: "sup-contact", label: "Contact us", group: "Support", href: "/contact", keywords: "email support message" },
  { id: "sup-fraud", label: "Report fraud", group: "Support", href: "/report-fraud", keywords: "fake certificate scam" },
  { id: "sup-grievance", label: "Grievance redressal", group: "Support", href: "/grievance", keywords: "complaint notice" },
  { id: "leg-terms", label: "Terms & Legal Centre", group: "Legal", href: "/terms#legal-information" },
  { id: "leg-privacy", label: "Privacy & Cookies", group: "Legal", href: "/privacy" },
  { id: "leg-refund", label: "Refund Policy", group: "Legal", href: "/refund-policy" },
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { resolved, setPreference } = useTheme();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const copyTimerRef = useRef<number | null>(null);

  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState<CommandItem[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      setCopiedLink(false);
      return;
    }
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
                id: `course-${c.slug}`,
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

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const actionItems = useMemo<CommandItem[]>(
    () => [
      {
        id: "act-theme",
        label: resolved === "dark" ? "Switch to light theme" : "Switch to dark theme",
        group: "Actions",
        action: "toggle-theme",
        keywords: "dark light mode appearance theme",
      },
      {
        id: "act-copy-link",
        label: copiedLink ? "Page link copied" : "Copy current page link",
        group: "Actions",
        action: "copy-link",
        keywords: "share url clipboard copy",
      },
    ],
    [resolved, copiedLink]
  );

  const trimmed = query.trim();
  const looksLikeCredential = /^MW-[A-Z0-9-]{4,}$/i.test(trimmed);

  const filtered = useMemo<CommandItem[]>(() => {
    const q = trimmed.toLowerCase();
    const credentialItem: CommandItem[] = looksLikeCredential
      ? [
          {
            id: `verify-${trimmed.toUpperCase()}`,
            label: `Verify ${trimmed.toUpperCase()}`,
            group: "Credential",
            href: `/verify/${encodeURIComponent(trimmed.toUpperCase())}`,
          },
        ]
      : [];

    if (!q) {
      const recentCourses = recentSlugs
        .map((slug) => courses.find((c) => c.slug === slug))
        .filter((c): c is CommandItem => Boolean(c))
        .slice(0, 3)
        .map((c) => ({ ...c, id: `recent-${c.slug}`, isRecent: true, group: "Recently viewed" }));
      const recentSet = new Set(recentCourses.map((c) => c.href));
      const restCourses = courses.filter((c) => !recentSet.has(c.href));
      return [...recentCourses, ...restCourses, ...STATIC_ITEMS, ...actionItems];
    }

    const matches = [...courses, ...STATIC_ITEMS, ...actionItems].filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.keywords ? i.keywords.toLowerCase().includes(q) : false)
    );
    return [...credentialItem, ...matches];
  }, [trimmed, looksLikeCredential, courses, recentSlugs, actionItems]);

  // Keep keyboard-selected row scrolled into view
  useEffect(() => {
    if (!open) return;
    optionRefs.current.get(activeIndex)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, filtered.length]);

  const handleEscape = useCallback(() => {
    if (query.length > 0) {
      setQuery("");
      setActiveIndex(0);
      inputRef.current?.focus();
      return true;
    }
    return false;
  }, [query]);

  const executeItem = useCallback(
    (item: CommandItem, openInNewTab = false) => {
      if (item.action === "toggle-theme") {
        setPreference(resolved === "dark" ? "light" : "dark");
        setQuery("");
        setActiveIndex(0);
        onClose();
        return;
      }

      if (item.action === "copy-link") {
        if (typeof window !== "undefined" && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(() => {});
        }
        setCopiedLink(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedLink(false);
          setQuery("");
          setActiveIndex(0);
          onClose();
        }, 550);
        return;
      }

      if (!item.href) return;

      if (openInNewTab) {
        window.open(item.href, "_blank", "noopener,noreferrer");
        setQuery("");
        setActiveIndex(0);
        onClose();
        return;
      }

      router.push(item.href);
      setQuery("");
      setActiveIndex(0);
      onClose();
    },
    [onClose, resolved, router, setPreference]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        setActiveIndex(filtered.length - 1);
      } else {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        setActiveIndex(0);
      } else {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
      return;
    }

    if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(filtered.length - 1);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) {
        executeItem(target, e.metaKey || e.ctrlKey);
      }
    }
  };

  const activeItem = filtered[activeIndex];
  const activeOptionId = activeItem ? `${listboxId}-opt-${activeItem.id}` : undefined;

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      onEscape={handleEscape}
      initialFocusRef={inputRef}
      title="Search MERITWISE"
      description="Search courses, help topics, pages, actions, or paste a Credential ID to verify."
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-label="Search courses, pages, and actions"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search courses, skills, help, or paste Credential ID…"
          autoFocus
          className="w-full min-h-[48px] pl-10 pr-10 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none focus:border-[var(--mw-gold)] transition-colors"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.06] dark:hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/60"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <ul
        id={listboxId}
        className="space-y-1 max-h-[50svh] overflow-y-auto pr-0.5"
        role="listbox"
        aria-label="Search results"
      >
        {filtered.length === 0 ? (
          <li className="py-10 text-center text-[14px] text-[var(--mw-ink-muted)]">
            No matching courses or pages for “{query}”.
          </li>
        ) : (
          filtered.map((item, idx) => {
            const isActive = activeIndex === idx;
            const isCredential = item.group === "Credential";
            const optId = `${listboxId}-opt-${item.id}`;
            return (
              <li key={item.id} role="presentation">
                <button
                  ref={(el) => {
                    if (el) optionRefs.current.set(idx, el);
                    else optionRefs.current.delete(idx);
                  }}
                  id={optId}
                  role="option"
                  aria-selected={isActive}
                  type="button"
                  tabIndex={-1}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={(e) => executeItem(item, e.metaKey || e.ctrlKey)}
                  className={cn(
                    "w-full min-h-[46px] px-3.5 rounded-[12px] flex items-center justify-between gap-3 text-left text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/50",
                    isActive
                      ? "bg-[var(--mw-gold-soft)]"
                      : "hover:bg-[var(--mw-ink)]/[0.04] dark:hover:bg-white/[0.06]"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 font-medium text-[var(--mw-ink)] truncate",
                      isCredential && "font-mono"
                    )}
                  >
                    {isCredential ? (
                      <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)] shrink-0" />
                    ) : item.isRecent ? (
                      <Clock className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] shrink-0" aria-hidden="true" />
                    ) : item.action === "toggle-theme" ? (
                      resolved === "dark" ? (
                        <Sun className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] shrink-0" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] shrink-0" />
                      )
                    ) : item.action === "copy-link" ? (
                      copiedLink ? (
                        <Check className="w-3.5 h-3.5 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] shrink-0" />
                      )
                    ) : null}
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
            );
          })
        )}
      </ul>

      <div className="hidden sm:flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-4 pt-3 border-t border-[var(--mw-border)] text-[11.5px] text-[var(--mw-ink-subtle)]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="mw-kbd">↑↓</kbd> Navigate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="mw-kbd">↵</kbd> Open
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="mw-kbd">⌘↵</kbd> New tab
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="mw-kbd">esc</kbd> {query.length > 0 ? "Clear" : "Close"}
        </span>
      </div>
    </AdaptiveSheet>
  );
}
