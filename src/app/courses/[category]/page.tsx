import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) notFound();

  const { courses } = await getPublishedCourses();
  const matched = courses.filter((c) => c.categorySlug === cat.slug);

  return (
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-12 space-y-8">
      <Link
        href="/courses"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> All courses
      </Link>

      <div className="max-w-2xl">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Discipline
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] text-[var(--mw-ink)] mt-1">
          {cat.name}
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)] mt-2">{cat.description}</p>
      </div>

      {matched.length === 0 ? (
        <div className="mw-surface rounded-[24px] p-10 text-center space-y-3">
          <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
            No published courses in {cat.name} yet
          </h2>
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Explore other free disciplines while new curriculum is reviewed.
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 mt-2 min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Browse all courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matched.map((c) => (
            <Link
              key={c.id}
              href={`/course/${c.slug}`}
              className="mw-surface rounded-[24px] p-6 flex flex-col hover:border-[var(--mw-gold)]/60 transition-colors"
            >
              <span className="text-[11px] uppercase tracking-widest font-semibold text-[var(--mw-deep-gold)] capitalize">
                {c.level}
              </span>
              <h2 className="font-editorial text-[24px] text-[var(--mw-ink)] mt-2">{c.title}</h2>
              <p className="text-[14px] text-[var(--mw-ink-muted)] mt-2 flex-1">{c.subtitle}</p>
              <div className="mt-5 pt-4 border-t border-[var(--mw-border)] flex items-center justify-between text-[13px] tabular">
                <span className="inline-flex items-center gap-1 text-[var(--mw-ink-subtle)]">
                  <Clock className="w-3.5 h-3.5" /> {formatDuration(c.totalDurationSeconds)}
                </span>
                <span className="font-semibold text-[var(--mw-ink)]">
                  Free · Cert {formatINR(c.certificationFeePaise)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
