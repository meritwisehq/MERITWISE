"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";

export interface PolicyDirectoryGroup {
  group: string;
  docs: Array<{
    route: string;
    title: string;
    summary: string;
    category: string;
    sectionCount: number;
  }>;
}

const QUICK_LINKS = [
  { label: "Refunds", href: "/refund-policy" },
  { label: "Privacy", href: "/privacy" },
  { label: "Grievance", href: "/grievance" },
  { label: "Terms", href: "/terms" },
] as const;

export function LegalDirectoryClient({ groups }: { groups: PolicyDirectoryGroup[] }) {
  const [query, setQuery] = useState("");
  const totalCount = useMemo(
    () => groups.reduce((acc, g) => acc + g.docs.length, 0),
    [groups]
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        docs: g.docs.filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.summary.toLowerCase().includes(q) ||
            g.group.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.docs.length > 0);
  }, [groups, query]);

  const shownCount = filteredGroups.reduce((acc, g) => acc + g.docs.length, 0);

  return (
    <div className="space-y-10">
      {/* Quick links + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" aria-label="Common policies">
          {QUICK_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium text-[var(--mw-ink)] inline-flex items-center hover:bg-[var(--mw-ink)]/[0.04]"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="relative w-full md:max-w-[340px]">
          <Search
            className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a policy"
            aria-label="Find a policy"
            className="w-full h-[46px] pl-10 pr-10 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <p className="text-[13px] text-[var(--mw-ink-subtle)] tabular" aria-live="polite">
        Showing {shownCount} of {totalCount} policy documents
      </p>

      {filteredGroups.length === 0 ? (
        <div className="py-12 px-6 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-center space-y-3">
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            No matching policies. Try a different word or clear your search.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky category index */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28">
            <nav aria-label="Policy categories">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--mw-ink-subtle)] mb-3">
                Categories
              </p>
              <ul className="space-y-2 border-l border-[var(--mw-border)] pl-4">
                {filteredGroups.map((g) => (
                  <li key={g.group}>
                    <a
                      href={`#cat-${g.group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                      className="text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                    >
                      {g.group} ({g.docs.length})
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Grouped editorial rows */}
          <div className="lg:col-span-9 space-y-12">
            {filteredGroups.map((g) => (
              <section
                key={g.group}
                id={`cat-${g.group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="scroll-mt-28 space-y-4"
              >
                <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                  {g.group}
                </h2>
                <ul className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
                  {g.docs.map((doc) => (
                    <li key={doc.route}>
                      <Link
                        href={doc.route}
                        className="group py-5 flex items-start justify-between gap-6 hover:bg-[var(--mw-ink)]/[0.015] transition-colors"
                      >
                        <div className="space-y-1.5 max-w-[60ch]">
                          <h3 className="text-[17px] font-medium text-[var(--mw-ink)] group-hover:underline underline-offset-4">
                            {doc.title}
                          </h3>
                          <p className="text-[14.5px] leading-[1.55] text-[var(--mw-ink-muted)]">
                            {doc.summary}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-[var(--mw-ink-subtle)] group-hover:text-[var(--mw-ink)] group-hover:translate-x-1 transition-all shrink-0 mt-1.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            {/* Operator & contact panel */}
            <section className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-6 sm:p-7 space-y-3">
              <h2 className="text-[17px] font-medium text-[var(--mw-ink)]">
                Platform operator &amp; redressal
              </h2>
              <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[62ch]">
                MERITWISE is a digital learning and professional certification platform owned and
                operated by AXIOMIS TECHNOLOGIES. Verified corporate disclosures, customer care,
                and grievance officer channels appear in Legal Information and Grievance redressal.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-[14px] font-medium">
                <Link href="/terms#legal-information" className="underline underline-offset-4 text-[var(--mw-ink)]">
                  Legal Information
                </Link>
                <Link href="/help#contact" className="underline underline-offset-4 text-[var(--mw-ink)]">
                  Contact us
                </Link>
                <Link href="/help#grievance" className="underline underline-offset-4 text-[var(--mw-ink)]">
                  Grievance redressal
                </Link>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
