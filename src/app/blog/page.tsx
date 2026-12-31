import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const metadata = {
  title: "Blog & Notes",
  description: "Reviewed essays on engineering, design systems, data analysis, and assessment-backed learning from MERITWISE.",
  alternates: { canonical: "/blog" },
};

const PUBLISHED_NOTES = [
  {
    title: "How our 90% unique playback progress engine works",
    category: "Learning Science",
    href: "/help/progress/how-does-90-percent-rule-work",
    summary: "Why seeking forward never advances credit and how interval merging keeps multi-device progress honest.",
  },
  {
    title: "Why MERITWISE uses PDFs instead of raw PowerPoint decks",
    category: "Curriculum Design",
    href: "/help/progress/why-no-ppt-links",
    summary: "Ensuring crisp typography, mobile reliability, and predictable layout across every phone and desktop.",
  },
  {
    title: "How employers verify a MERITWISE Certificate of Completion",
    category: "Credentials",
    href: "/verify",
    summary: "Understanding QR verification, revocation states, and privacy-minimal public lookup fields.",
  },
];

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <header className="max-w-[680px] space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Editorial</span>
        </p>
        <h1 className="font-medium tracking-[-0.04em] leading-[1.04] text-[36px] sm:text-[56px] text-[var(--mw-ink)]">
          Blog &amp; notes.
        </h1>
        <p className="text-[16.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
          Only reviewed articles and platform notes are published here — no filler posts or
          unverified claims.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[var(--mw-border)] divide-y md:divide-y-0 md:divide-x divide-[var(--mw-border)]">
        {PUBLISHED_NOTES.map((note) => (
          <Link
            key={note.title}
            href={note.href}
            className="group py-8 md:px-7 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                  {note.category}
                </span>
                <ArrowUpRight className="w-4 h-4 text-[var(--mw-ink-subtle)] group-hover:text-[var(--mw-ink)] transition-colors" />
              </div>
              <h2 className="text-[20px] font-medium leading-[1.28] text-[var(--mw-ink)]">
                {note.title}
              </h2>
              <p className="text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)]">
                {note.summary}
              </p>
            </div>
            <span className="text-[13.5px] font-medium text-[var(--mw-ink)]">Read note</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
