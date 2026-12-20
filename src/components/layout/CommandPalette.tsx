"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";

interface CommandItem {
  label: string;
  group: string;
  href: string;
}

const STATIC_ITEMS: readonly CommandItem[] = [
  { label: "Courses", group: "Explore", href: "/courses" },
  { label: "How it works", group: "Explore", href: "/how-it-works" },
  { label: "Certification", group: "Explore", href: "/certification" },
  { label: "Verify a certificate", group: "Explore", href: "/verify" },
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

  useEffect(() => {
    if (!open || courses.length > 0) return;
    fetch("/api/courses")
      .then((r) => r.json())
      .then((json: { ok?: boolean; data?: Array<{ title: string; slug: string; categoryName?: string }> }) => {
        if (json.ok && Array.isArray(json.data)) {
          setCourses(
            json.data.map((c) => ({
              label: c.title,
              group: c.categoryName || "Course",
              href: `/course/${c.slug}`,
            }))
          );
        }
      })
      .catch(() => {
        // Ignore network errors gracefully
      });
  }, [open, courses.length]);

  const trimmed = query.trim();
  const looksLikeCredential = /^MW-[A-Z0-9-]{4,}$/i.test(trimmed);

  const filtered = useMemo(() => {
    const q = trimmed.toLowerCase();
    const all = [...courses, ...STATIC_ITEMS];
    if (!q) return all;
    return all.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [trimmed, courses]);

  const go = (href: string) => {
    router.push(href);
    setQuery("");
    onClose();
  };

  return (
    <AdaptiveSheet
      open={open}
      onClose={onClose}
      title="Quick navigation"
      description="Search courses, jump to any student view, paste a Credential ID, or open policies."
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, pages, or paste Credential ID…"
          autoFocus
          className="w-full min-h-[44px] pl-10 pr-4 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
        />
      </div>

      <ul className="space-y-1 max-h-[50svh] overflow-y-auto">
        {looksLikeCredential && (
          <li>
            <button
              type="button"
              onClick={() => go(`/verify/${encodeURIComponent(trimmed.toUpperCase())}`)}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] flex items-center justify-between gap-2 text-left text-[14px] bg-[var(--mw-gold-soft)]"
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
          <li className="py-8 text-center text-[13px] text-[var(--mw-ink-muted)]">
            No matching destination for “{query}”.
          </li>
        ) : (
          filtered.map((item) => (
            <li key={`${item.group}-${item.href}`}>
              <button
                type="button"
                onClick={() => go(item.href)}
                className="w-full min-h-[44px] px-3.5 rounded-[12px] flex items-center justify-between gap-2 text-left text-[14px] hover:bg-[var(--mw-gold-soft)] transition-colors"
              >
                <span className="font-medium text-[var(--mw-ink)] truncate">{item.label}</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--mw-ink-subtle)] shrink-0">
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
