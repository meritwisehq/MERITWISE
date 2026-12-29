import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedCourses } from "@/lib/data/catalogue-source";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Instructors",
  description: "Meet the educators and curriculum authors behind MERITWISE programs.",
  alternates: { canonical: "/instructors" },
};

export default async function InstructorsIndexPage() {
  const { courses } = await getPublishedCourses();

  const instructorMap = new Map<
    string,
    { slug: string; name: string; role: string; bio: string; courseCount: number }
  >();

  for (const c of courses) {
    if (!c.instructor.name) continue;
    const slug =
      c.instructor.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "faculty";
    const existing = instructorMap.get(slug);
    if (existing) {
      existing.courseCount += 1;
    } else {
      instructorMap.set(slug, {
        slug,
        name: c.instructor.name,
        role: c.schoolName ?? "MERITWISE Faculty",
        bio: c.instructor.bio ?? "Curriculum author and subject-matter reviewer.",
        courseCount: 1,
      });
    }
  }

  const instructors = Array.from(instructorMap.values());

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-14">
      <header className="max-w-[680px] space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Faculty</span>
        </p>
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 5vw, 66px)" }}
        >
          Instructors.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.58] text-[var(--mw-ink-muted)]">
          Curriculum authors and domain reviewers shaping practical, assessment-verified learning
          at MERITWISE.
        </p>
      </header>

      {instructors.length === 0 ? (
        <div className="py-16 border-y border-[var(--mw-border)] space-y-3 max-w-[540px]">
          <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
            Faculty profiles coming soon.
          </h2>
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            Instructor profiles appear here automatically as courses are published.
          </p>
          <div className="pt-2">
            <Link href="/courses" className="mw-link-underline text-[14.5px] font-medium text-[var(--mw-ink)]">
              Explore courses
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-y border-[var(--mw-border)] divide-y md:divide-y-0 md:gap-x-10">
          {instructors.map((inst) => (
            <Link
              key={inst.slug}
              href={`/instructors/${inst.slug}`}
              className="group py-8 flex flex-col justify-between gap-5 border-b border-[var(--mw-border)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {inst.role}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--mw-ink-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--mw-ink)]" />
                </div>
                <h2 className="text-[24px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                  {inst.name}
                </h2>
                <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] line-clamp-3">
                  {inst.bio}
                </p>
              </div>
              <span className="text-[13px] text-[var(--mw-ink-subtle)] tabular">
                {inst.courseCount} {inst.courseCount === 1 ? "course" : "courses"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
