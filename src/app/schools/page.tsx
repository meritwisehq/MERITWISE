import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Academic Schools",
  description:
    "Explore MERITWISE academic schools organizing structured programs across Technology, Electronics & Semiconductors, and Business & Management.",
  alternates: { canonical: "/schools" },
};

export default async function SchoolsIndexPage() {
  const [schools, { courses }] = await Promise.all([getSchools(), getPublishedCourses()]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-14">
      <header className="max-w-[680px] space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Academic schools</span>
        </p>
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 5vw, 66px)" }}
        >
          Schools.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.58] text-[var(--mw-ink-muted)]">
          Structured learning programs grouped by academic discipline, practical foundations, and
          assessment standards.
        </p>
      </header>

      {schools.length === 0 ? (
        <div className="py-16 border-y border-[var(--mw-border)] space-y-3 max-w-[540px]">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
            Academic schools are being configured.
          </h2>
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            Published schools will appear here automatically once finalized in the catalogue.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {schools.map((school, idx) => {
            const count = courses.filter((c) => c.schoolId === school.id).length;
            return (
              <Link
                key={school.id}
                href={`/schools/${school.slug}`}
                className="group py-9 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-baseline transition-colors hover:bg-[var(--mw-bg-alt)]/40 -mx-4 px-4 rounded-[12px]"
              >
                <span className="md:col-span-1 text-[13px] font-medium tabular text-[var(--mw-gold)]">
                  0{idx + 1}
                </span>
                <div className="md:col-span-7 space-y-2.5">
                  <p className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">
                    {school.displayCategory}
                  </p>
                  <h2
                    className="font-medium tracking-[-0.03em] leading-[1.1] text-[var(--mw-ink)] transition-transform duration-200 group-hover:translate-x-1"
                    style={{ fontSize: "clamp(26px, 3vw, 40px)" }}
                  >
                    {school.name}
                  </h2>
                  <p className="text-[15px] sm:text-[16px] leading-[1.62] text-[var(--mw-ink-muted)] max-w-[56ch]">
                    {school.description}
                  </p>
                </div>
                <div className="md:col-span-4 flex md:justify-end items-center gap-4 text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
                  <span>
                    {count} {count === 1 ? "course" : "courses"}
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-[var(--mw-ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--mw-ink)]" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
