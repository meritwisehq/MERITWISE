import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const metadata: Metadata = {
  title: "Updates & Changelog",
  description: "Course releases, platform improvements, and official MERITWISE announcements.",
  alternates: { canonical: "/updates" },
};

const UPDATES = [
  {
    date: "December 2026",
    category: "Design & UX",
    title: "New editorial identity and signature brand accent",
    body: "Introduced the updated centered hero typography, unified the interface around the exact golden mark from the MERITWISE logo, and refined light and dark optical glass surfaces.",
  },
  {
    date: "December 2026",
    category: "Credentials",
    title: "Dedicated employer verification guide",
    body: "Added the For Employers page outlining live credential status checks, privacy-first disclosures, and how to report suspected certificate misuse.",
    href: "/for-employers",
    cta: "Read guide",
  },
  {
    date: "December 2026",
    category: "Platform",
    title: "Schools directory and keyboard command palette",
    body: "Added dedicated academic school landing pages, quick category filters in the course catalogue, and full arrow-key navigation in the ⌘K command palette.",
    href: "/schools",
    cta: "Explore schools",
  },
];

export default function UpdatesPage() {
  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-14 sm:py-20 space-y-14">
      <header className="space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Changelog</span>
        </p>
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 4.8vw, 58px)" }}
        >
          Updates.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[56ch]">
          Course releases, platform improvements, and announcements from MERITWISE.
        </p>
      </header>

      <ol className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
        {UPDATES.map((entry) => (
          <li
            key={entry.title}
            className="py-9 sm:py-11 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8 items-baseline"
          >
            <div className="sm:col-span-3 space-y-1">
              <p className="text-[13px] font-medium tabular text-[var(--mw-ink-subtle)]">
                {entry.date}
              </p>
              <p className="text-[12px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {entry.category}
              </p>
            </div>
            <div className="sm:col-span-9 space-y-2.5">
              <h2 className="text-[21px] sm:text-[24px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                {entry.title}
              </h2>
              <p className="text-[15.5px] leading-[1.68] text-[var(--mw-ink-muted)] max-w-[60ch]">
                {entry.body}
              </p>
              {entry.href && entry.cta && (
                <div className="pt-1">
                  <Link
                    href={entry.href}
                    className="mw-link-underline text-[14px] font-medium text-[var(--mw-ink)]"
                  >
                    {entry.cta}
                  </Link>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
