"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ClipboardCheck,
  Compass,
  Copy,
  History,
  LayoutDashboard,
  LifeBuoy,
  Moon,
  Receipt,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

type PaletteItem = {
  id: string;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
  action?: "toggle-theme" | "copy-link";
  keywords?: string;
};

const BASE_COMMAND_ITEMS: readonly PaletteItem[] = [
  { id: "nav-courses", label: "Courses", group: "Explore", href: "/courses", icon: BookOpen },
  { id: "nav-journal", label: "MERITWISE Journal", group: "Explore", href: "/blog", icon: BookOpen, keywords: "blog articles essays magazine news" },
  { id: "nav-schools", label: "Academic schools", group: "Explore", href: "/schools", icon: Compass },
  { id: "nav-instructors", label: "Instructors", group: "Explore", href: "/instructors", icon: Sparkles },
  { id: "nav-how-it-works", label: "How it works", group: "Explore", href: "/how-it-works", icon: Compass },
  { id: "nav-certification", label: "Certification", group: "Explore", href: "/certification", icon: Sparkles },
  { id: "nav-employers", label: "For employers", group: "Explore", href: "/for-employers", icon: ShieldCheck },
  { id: "nav-updates", label: "Updates & changelog", group: "Explore", href: "/updates", icon: History },
  { id: "nav-verify", label: "Verify a certificate", group: "Explore", href: "/verify", icon: ShieldCheck, keywords: "credential id check" },
  { id: "acc-dashboard", label: "Dashboard", group: "Account", href: "/dashboard", icon: LayoutDashboard },
  { id: "acc-learning", label: "My learning", group: "Account", href: "/my-learning", icon: BookOpen },
  { id: "acc-certs", label: "Certificate wallet", group: "Account", href: "/certificates", icon: Award },
  { id: "acc-history", label: "Learning history", group: "Account", href: "/history", icon: History },
  { id: "acc-purchases", label: "Purchases & receipts", group: "Account", href: "/purchases", icon: Receipt },
  { id: "acc-assessments", label: "Assessments", group: "Account", href: "/assessments", icon: ClipboardCheck },
  { id: "sup-help", label: "Help centre", group: "Support", href: "/help", icon: LifeBuoy },
  { id: "leg-policies", label: "Legal & policies", group: "Legal", href: "/legal", icon: Scale },
];

const CREDENTIAL_ID_PATTERN = /^MW-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/i;
const CREDENTIAL_PREFIX_PATTERN = /^MW(?:-[A-Z0-9]{2,}){1,3}$/i;

function detectCredentialCode(raw: string): string | null {
  const trimmed = raw.trim().toUpperCase();
  if (CREDENTIAL_ID_PATTERN.test(trimmed) || CREDENTIAL_PREFIX_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { resolved, setPreference } = useTheme();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const copyTimerRef = useRef<number | null>(null);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const allItems = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: "act-theme",
        label: resolved === "dark" ? "Switch to light theme" : "Switch to dark theme",
        group: "Actions",
        icon: resolved === "dark" ? Sun : Moon,
        action: "toggle-theme",
        keywords: "dark light mode appearance theme",
      },
      {
        id: "act-copy-link",
        label: copiedLink ? "Page link copied" : "Copy current page link",
        group: "Actions",
        icon: copiedLink ? Check : Copy,
        action: "copy-link",
        keywords: "share url clipboard copy",
      },
    ];
    return [...BASE_COMMAND_ITEMS, ...actions];
  }, [resolved, copiedLink]);

  const filtered = useMemo<PaletteItem[]>(() => {
    const q = query.trim();
    const detectedCode = detectCredentialCode(q);
    const credentialItem: PaletteItem[] = detectedCode
      ? [
          {
            id: `verify-${detectedCode}`,
            label: `Verify credential ${detectedCode}`,
            group: "Credential",
            href: `/verify/${encodeURIComponent(detectedCode)}`,
            icon: ShieldCheck,
          },
        ]
      : [];

    if (!q) return allItems;
    const lower = q.toLowerCase();
    const matches = allItems.filter(
      (i) =>
        i.label.toLowerCase().includes(lower) ||
        i.group.toLowerCase().includes(lower) ||
        (i.keywords ? i.keywords.toLowerCase().includes(lower) : false)
    );
    return [...credentialItem, ...matches];
  }, [query, allItems]);

  const grouped = useMemo(() => {
    const groups: { name: string; items: { item: PaletteItem; flatIndex: number }[] }[] = [];
    const seen = new Map<string, number>();
    filtered.forEach((item, flatIndex) => {
      const idx = seen.get(item.group);
      if (idx === undefined) {
        seen.set(item.group, groups.length);
        groups.push({ name: item.group, items: [{ item, flatIndex }] });
      } else {
        groups[idx]?.items.push({ item, flatIndex });
      }
    });
    return groups;
  }, [filtered]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setCopiedLink(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Scroll the highlighted option into view when navigating with arrow/Home/End keys
  useEffect(() => {
    if (!open) return;
    const el = optionRefs.current.get(activeIndex);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, filtered.length]);

  const handleEscape = useCallback(() => {
    if (query.length > 0) {
      setQuery("");
      inputRef.current?.focus();
      return true;
    }
    return false;
  }, [query]);

  const executeItem = useCallback(
    (item: PaletteItem, openInNewTab = false) => {
      if (item.action === "toggle-theme") {
        setPreference(resolved === "dark" ? "light" : "dark");
        setQuery("");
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
          onClose();
        }, 550);
        return;
      }

      if (!item.href) return;

      if (openInNewTab) {
        window.open(item.href, "_blank", "noopener,noreferrer");
        setQuery("");
        onClose();
        return;
      }

      router.push(item.href);
      setQuery("");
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
        setActiveIndex((i) => (i + 1) % filtered.length);
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (e.metaKey || e.ctrlKey) {
        setActiveIndex(0);
      } else {
        setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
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
      description="Search courses, pages, actions, or paste a Credential ID to verify."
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
          aria-label="Search destinations and actions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search courses, pages, or paste Credential ID…"
          autoFocus
          className="w-full min-h-[46px] pl-10 pr-10 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none focus:border-[var(--mw-gold)] transition-colors"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.06] dark:hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/60"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div
        id={listboxId}
        role="listbox"
        aria-label="Search results"
        className="max-h-[46svh] overflow-y-auto pr-1 space-y-4"
      >
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-[14px] font-medium text-[var(--mw-ink)]">No matching destination</p>
            <p className="text-[13px] text-[var(--mw-ink-muted)]">
              Nothing found for “{query}”. Try “courses”, “verify”, or paste a Credential ID.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.name} role="group" aria-label={group.name} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
                {group.name}
              </p>
              <ul className="space-y-0.5">
                {group.items.map(({ item, flatIndex }) => {
                  const Icon = item.icon;
                  const isActive = flatIndex === activeIndex;
                  const optId = `${listboxId}-opt-${item.id}`;
                  return (
                    <li key={item.id} role="presentation">
                      <button
                        ref={(el) => {
                          if (el) optionRefs.current.set(flatIndex, el);
                          else optionRefs.current.delete(flatIndex);
                        }}
                        id={optId}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        tabIndex={-1}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={(e) => executeItem(item, e.metaKey || e.ctrlKey)}
                        className={cn(
                          "w-full min-h-[44px] px-3 rounded-[12px] flex items-center justify-between gap-3 text-left text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/50",
                          isActive
                            ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                            : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                        )}
                      >
                        <span className="inline-flex items-center gap-3 min-w-0">
                          <Icon
                            className={cn(
                              "w-4 h-4 shrink-0",
                              isActive
                                ? "text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]"
                                : "text-[var(--mw-ink-subtle)]"
                            )}
                            strokeWidth={1.75}
                          />
                          <span className="font-medium text-[var(--mw-ink)] truncate">
                            {item.label}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-2 shrink-0">
                          <span className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--mw-ink-subtle)]">
                            {item.group}
                          </span>
                          <ArrowRight
                            className={cn(
                              "w-3.5 h-3.5 shrink-0 transition-all",
                              isActive
                                ? "opacity-80 translate-x-0 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]"
                                : "opacity-0 -translate-x-1"
                            )}
                          />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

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
