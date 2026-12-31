import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const metadata = {
  title: "Learning Resources",
  description: "Original guides, roadmaps, tutorials, interview prep, and reference glossaries supporting learners on MERITWISE.",
  alternates: { canonical: "/resources" },
};

const RESOURCE_HUBS = [
  { title: "Learning Roadmaps", href: "/roadmaps", description: "Step-by-step course sequences across engineering, analytics, and design." },
  { title: "Glossary", href: "/glossary", description: "Plain-English technical definitions without jargon overload." },
  { title: "Blog & Notes", href: "/blog", description: "Reviewed essays on learning science, curriculum craft, and verification." },
  { title: "Tutorials", href: "/tutorials", description: "Focused walkthroughs and applied reference guides." },
  { title: "Interview Preparation", href: "/interview-preparation", description: "Concept checklists mapped directly to core modules." },
  { title: "Career Guides", href: "/career-guides", description: "Honest skill maps showing tools, prerequisites, and progression." },
  { title: "Practice & Readiness", href: "/practice", description: "Exam format, scoring bands, and reassessment guidelines." },
  { title: "Help Centre (38 Q&As)", href: "/help", description: "Answers on enrollment, progress tracking, payments, and certificates." },
];

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <header className="max-w-[680px] space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Library</span>
        </p>
        <h1 className="font-medium tracking-[-0.04em] leading-[1.04] text-[36px] sm:text-[56px] text-[var(--mw-ink)]">
          Learning resources.
        </h1>
        <p className="text-[16.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
          Structured study paths, reference glossaries, and reviewed guides supporting your
          coursework and assessment preparation.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-y border-[var(--mw-border)] divide-y md:divide-y-0">
        {RESOURCE_HUBS.map((hub) => (
          <Link
            key={hub.href}
            href={hub.href}
            className="group p-6 border-b border-[var(--mw-border)] flex flex-col justify-between gap-4 hover:bg-[var(--mw-surface-muted)]/60 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-medium text-[var(--mw-ink)]">{hub.title}</h2>
                <ArrowUpRight className="w-4 h-4 text-[var(--mw-ink-subtle)] group-hover:text-[var(--mw-ink)] shrink-0" />
              </div>
              <p className="text-[14px] leading-[1.55] text-[var(--mw-ink-muted)]">
                {hub.description}
              </p>
            </div>
            <span className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              Open hub
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
