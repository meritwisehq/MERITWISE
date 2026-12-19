"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";

const COMMAND_ITEMS = [
  { label: "Explore free courses", group: "Public", href: "/courses" },
  { label: "How MERITWISE works", group: "Public", href: "/how-it-works" },
  { label: "Sample certificate preview", group: "Public", href: "/sample-certificate" },
  { label: "Verify a certificate", group: "Public", href: "/verify" },
  { label: "Certification pricing & terms", group: "Public", href: "/pricing" },
  { label: "Student dashboard", group: "Student", href: "/dashboard" },
  { label: "My learning & resume", group: "Student", href: "/my-learning" },
  { label: "Certificate wallet", group: "Student", href: "/certificates" },
  { label: "Permanent learning history", group: "Student", href: "/history" },
  { label: "Purchases & receipts", group: "Student", href: "/purchases" },
  { label: "Assessments", group: "Student", href: "/assessments" },
  { label: "Help centre & 36+ Q&As", group: "Support", href: "/help" },
  { label: "Legal centre", group: "Legal", href: "/legal" },
  { label: "Admin operations console", group: "Operations", href: "/admin" },
  { label: "Analytics suite", group: "Operations", href: "/admin/analytics" },
] as const;

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title="Quick navigation"
      description="Jump to any course section, student view, verification tool, or policy."
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a destination…"
          autoFocus
          className="w-full min-h-[44px] pl-10 pr-4 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
        />
      </div>

      <ul className="space-y-1 max-h-[50svh] overflow-y-auto">
        {filtered.length === 0 ? (
          <li className="py-8 text-center text-[13px] text-[var(--mw-ink-muted)]">
            No matching destination for “{query}”.
          </li>
        ) : (
          filtered.map((item) => (
            <li key={item.href}>
              <button
                type="button"
                onClick={() => {
                  router.push(item.href);
                  setQuery("");
                  onClose();
                }}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] flex items-center justify-between gap-2 text-left text-[14px] hover:bg-[var(--mw-gold-soft)] transition-colors"
              >
                <span className="font-medium text-[var(--mw-ink)]">{item.label}</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--mw-ink-subtle)]">
                  {item.group}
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
