import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getCategories, getPublishedCourses } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CategoryCoursesPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const [categories, { courses }] = await Promise.all([
    getCategories(),
    getPublishedCourses(),
  ]);
  const cat = categories.find((c) => c.slug === category);
  if (!cat) notFound();

  const matching = courses.filter((c) => c.categorySlug === cat.slug);

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <div className="space-y-4">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
        >
          <ArrowLeft className="w-4 h-4" /> All courses
        </Link>
        {cat.schoolName && (
          <p className="text-[13.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            {cat.schoolName}
          </p>
        )}
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 5vw, 64px)" }}
        >
          {cat.name}
        </h1>
        <p className="text-[17px] text-[var(--mw-ink-muted)] max-w-[60ch]">{cat.description}</p>
      </div>

      {matching.length === 0 ? (
        <div className="border-t border-[var(--mw-border)] py-16 space-y-3">
          <h2 className="text-[22px] font-medium text-[var(--mw-ink)]">
            No published courses yet
          </h2>
          <p className="text-[15px] text-[var(--mw-ink-muted)] max-w-[52ch]">
            Programs in {cat.name} are currently in preparation and will appear here automatically
            once published.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 border-t border-[var(--mw-border)] pt-12">
          {matching.map((course) => (
            <article key={course.id} className="group flex flex-col">
              <Link
                href={`/course/${course.slug}`}
                className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] bg-[var(--mw-bg-alt)] block border border-[var(--mw-border)]"
              >
                {course.coverImage ? (
                  <img
                    src={course.coverImage}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col justify-between p-5">
                    <span className="font-mono text-[11.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      {course.courseCode ?? ""}
                    </span>
                    <span className="text-[13px] text-[var(--mw-ink-subtle)]">{course.categoryName}</span>
                  </div>
                )}
              </Link>
              <div className="pt-4 space-y-2">
                <h2 className="text-[21px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                  <Link href={`/course/${course.slug}`} className="inline-flex items-start gap-1">
                    <span>{course.title}</span>
                    <ArrowUpRight className="w-4 h-4 mt-1 opacity-60" />
                  </Link>
                </h2>
                <p className="text-[14.5px] text-[var(--mw-ink-muted)] line-clamp-2">
                  {course.shortDescription ?? course.subtitle}
                </p>
                <div className="pt-3 border-t border-[var(--mw-border)] flex items-center justify-between text-[13.5px]">
                  <span className="font-medium text-[var(--mw-ink)]">
                    {course.status === "coming_soon"
                      ? "Coming Soon"
                      : course.sellingPricePaise !== null
                        ? formatINR(course.sellingPricePaise)
                        : "Pricing TBA"}
                  </span>
                  <span className="text-[var(--mw-ink-subtle)] tabular">
                    {course.totalDurationSeconds > 0
                      ? formatDuration(course.totalDurationSeconds)
                      : course.difficultyLabel}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
