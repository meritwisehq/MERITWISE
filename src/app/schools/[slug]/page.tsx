import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { formatDuration, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const schools = await getSchools();
  const school = schools.find((s) => s.slug === slug);
  if (!school) return { title: "School Not Found" };
  return {
    title: school.name,
    description: school.description,
    alternates: { canonical: `/schools/${school.slug}` },
  };
}

export default async function SchoolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [schools, { courses }] = await Promise.all([getSchools(), getPublishedCourses()]);
  const school = schools.find((s) => s.slug === slug);
  if (!school) notFound();

  const schoolCourses = courses.filter((c) => c.schoolId === school.id);

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 sm:py-16 space-y-12">
      <Link
        href="/schools"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> All academic schools
      </Link>

      <header className="max-w-[760px] space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>{school.displayCategory}</span>
        </p>
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 4.8vw, 62px)" }}
        >
          {school.name}
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[60ch]">
          {school.description}
        </p>
      </header>

      <section className="pt-8 border-t border-[var(--mw-border)] space-y-8">
        <div className="flex items-center justify-between text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
          <span>
            {schoolCourses.length} published {schoolCourses.length === 1 ? "course" : "courses"}
          </span>
          <Link href="/courses" className="mw-link-underline text-[var(--mw-ink)] font-medium">
            View full catalogue
          </Link>
        </div>

        {schoolCourses.length === 0 ? (
          <div className="py-14 space-y-3 max-w-[520px]">
            <h2 className="text-[22px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
              Programs in preparation.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)]">
              Courses under {school.name} will appear here automatically as soon as they are
              finalized and opened for enrollment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {schoolCourses.map((course) => (
              <article key={course.id} className="group flex flex-col">
                <Link
                  href={`/course/${course.slug}`}
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] bg-[var(--mw-bg-alt)] border border-[var(--mw-border)] block"
                >
                  {course.coverImage ? (
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-6">
                      <span className="font-mono text-[11.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                        {course.courseCode ?? ""}
                      </span>
                      <span className="text-[13.5px] text-[var(--mw-ink-subtle)]">
                        {course.categoryName}
                      </span>
                    </div>
                  )}
                </Link>
                <div className="pt-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[13px] text-[var(--mw-ink-subtle)] mb-2 gap-2">
                    <span className="truncate">{course.categoryName}</span>
                    <span className="tabular shrink-0">
                      {course.difficultyLabel}
                      {course.totalDurationSeconds > 0
                        ? ` · ${formatDuration(course.totalDurationSeconds)}`
                        : ""}
                    </span>
                  </div>
                  <h3 className="text-[21px] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--mw-ink)]">
                    <Link
                      href={`/course/${course.slug}`}
                      className="inline-flex items-start gap-1.5 group-hover:opacity-80 transition-opacity"
                    >
                      <span>{course.title}</span>
                      <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-70 group-hover:translate-x-0" />
                    </Link>
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)] flex-1 line-clamp-3">
                    {course.shortDescription ?? course.subtitle}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[var(--mw-border)] flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-[var(--mw-ink)]">
                      {course.status === "coming_soon"
                        ? "Coming Soon"
                        : course.sellingPricePaise !== null
                          ? formatINR(course.sellingPricePaise)
                          : "Pricing TBA"}
                    </span>
                    <span className="text-[var(--mw-ink-subtle)] tabular">
                      {course.stats.modulesCount > 0
                        ? `${course.stats.modulesCount} modules`
                        : "Self-paced"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
