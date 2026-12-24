"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Compass,
  History,
  LayoutDashboard,
  LifeBuoy,
  Receipt,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { cn } from "@/lib/utils";

const COMMAND_ITEMS = [
  { label: "Courses", group: "Explore", href: "/courses", icon: BookOpen },
  { label: "Academic schools", group: "Explore", href: "/schools", icon: Compass },
  { label: "Instructors", group: "Explore", href: "/instructors", icon: Sparkles },
  { label: "How it works", group: "Explore", href: "/how-it-works", icon: Compass },
  { label: "Certification", group: "Explore", href: "/certification", icon: Sparkles },
  { label: "For employers", group: "Explore", href: "/for-employers", icon: ShieldCheck },
  { label: "Updates & changelog", group: "Explore", href: "/updates", icon: History },
  { label: "Verify a certificate", group: "Explore", href: "/verify", icon: ShieldCheck },
  { label: "Dashboard", group: "Account", href: "/dashboard", icon: LayoutDashboard },
  { label: "My learning", group: "Account", href: "/my-learning", icon: BookOpen },
  { label: "Certificate wallet", group: "Account", href: "/certificates", icon: Award },
  { label: "Learning history", group: "Account", href: "/history", icon: History },
  { label: "Purchases & receipts", group: "Account", href: "/purchases", icon: Receipt },
  { label: "Assessments", group: "Account", href: "/assessments", icon: ClipboardCheck },
  { label: "Help centre", group: "Support", href: "/help", icon: LifeBuoy },
  { label: "Legal & policies", group: "Legal", href: "/legal", icon: Scale },
] as const;

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [query]);

  const grouped = useMemo(() => {
    const groups: { name: string; items: { item: (typeof COMMAND_ITEMS)[number]; flatIndex: number }[] }[] = [];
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

  const navigate = (href: string) => {
    router.push(href);
    setQuery("");
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) navigate(target.href);
    }
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title="Quick navigation"
      description="Jump to any course section, learner workspace, verification tool, or policy."
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search destinations…"
          autoFocus
          aria-label="Search destinations"
          className="w-full min-h-[46px] pl-10 pr-4 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none focus:border-[var(--mw-gold)] transition-colors"
        />
      </div>

      <div className="max-h-[46svh] overflow-y-auto pr-1 space-y-4">
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-[14px] font-medium text-[var(--mw-ink)]">No matching destination</p>
            <p className="text-[13px] text-[var(--mw-ink-muted)]">
              Nothing found for “{query}”. Try “courses” or “verify”.
            </p>
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.name} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
                {group.name}
              </p>
              <ul className="space-y-0.5">
                {group.items.map(({ item, flatIndex }) => {
                  const Icon = item.icon;
                  const isActive = flatIndex === activeIndex;
                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => navigate(item.href)}
                        className={cn(
                          "w-full min-h-[44px] px-3 rounded-[12px] flex items-center justify-between gap-3 text-left text-[14px] transition-colors",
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
                        <ArrowRight
                          className={cn(
                            "w-3.5 h-3.5 shrink-0 transition-all",
                            isActive
                              ? "opacity-80 translate-x-0 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]"
                              : "opacity-0 -translate-x-1"
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      <div className="hidden sm:flex items-center justify-between gap-4 mt-4 pt-3 border-t border-[var(--mw-border)] text-[11.5px] text-[var(--mw-ink-subtle)]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="mw-kbd">↑↓</kbd> Navigate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="mw-kbd">↵</kbd> Open
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="mw-kbd">esc</kbd> Close
        </span>
      </div>
    </AdaptiveSheet>
  );
}
