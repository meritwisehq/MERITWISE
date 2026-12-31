import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const metadata = {
  title: "Learning Roadmaps",
  description: "Clear step-by-step sequences across web engineering, analytics, and interface design.",
  alternates: { canonical: "/roadmaps" },
};

const TRACKS = [
  {
    title: "Web Accessibility & Frontend Craft",
    level: "Beginner to Intermediate",
    steps: [
      "Semantic HTML landmarks & accessible document structure",
      "Keyboard focus order, skip links, and accessible form errors",
      "WCAG 2.2 AA color contrast, reduced motion, and responsive layouts",
      "Timed final assessment & verified Certificate of Completion",
    ],
    href: "/courses",
  },
  {
    title: "SQL & Data Analysis Foundations",
    level: "Beginner to Intermediate",
    steps: [
      "Relational tables, primary/foreign keys, and NULL semantics",
      "Filtering, grouping, aggregations, and safe multi-table joins",
      "Metric denominators, IST date bucketing, and transparent reporting",
      "Timed final assessment & verified Certificate of Completion",
    ],
    href: "/courses",
  },
  {
    title: "Interface Typography & Design Systems",
    level: "Beginner to Advanced",
    steps: [
      "Type scales, optical sizing, tabular numerals, and readable line lengths",
      "Spacing grids, surface elevation, and light/dark theme tokens",
      "Component states, accessible focus rings, and responsive fluidity",
      "Timed final assessment & verified Certificate of Completion",
    ],
    href: "/courses",
  },
];

export default function RoadmapsPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <header className="max-w-[680px] space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Study Paths</span>
        </p>
        <h1 className="font-medium tracking-[-0.04em] leading-[1.04] text-[36px] sm:text-[56px] text-[var(--mw-ink)]">
          Learning roadmaps.
        </h1>
        <p className="text-[16.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
          Follow structured sequences from core foundations through assessment-verified mastery.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {TRACKS.map((track) => (
          <section
            key={track.title}
            className="mw-surface rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                  {track.level}
                </p>
                <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                  {track.title}
                </h2>
              </div>
              <ol className="space-y-3 text-[14.5px] text-[var(--mw-ink-muted)]">
                {track.steps.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-mono text-[12px] text-[var(--mw-gold)] pt-0.5 shrink-0">
                      0{i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <Link
              href={track.href}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--mw-ink)] hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
            >
              Explore matching courses <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
