import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HELP_ARTICLES } from "@/lib/data/help-content";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export function generateStaticParams() {
  return HELP_ARTICLES.map((a) => ({
    category: a.categorySlug,
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const article = HELP_ARTICLES.find((a) => a.categorySlug === category && a.slug === slug);
  if (!article) return { title: "Help Article" };
  return {
    title: article.question,
    description: article.answer.slice(0, 155),
    alternates: { canonical: `/help/${article.categorySlug}/${article.slug}` },
  };
}

export default async function HelpArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const article = HELP_ARTICLES.find((a) => a.categorySlug === category && a.slug === slug);
  if (!article) notFound();

  const related = HELP_ARTICLES.filter(
    (a) => a.categorySlug === article.categorySlug && a.slug !== article.slug
  ).slice(0, 5);

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <Link
        href="/help"
        className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Help Centre
      </Link>

      <article className="space-y-6">
        <p className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>{article.category}</span>
        </p>
        <h1 className="font-medium tracking-[-0.035em] leading-[1.12] text-[30px] sm:text-[42px] text-[var(--mw-ink)]">
          {article.question}
        </h1>
        <div className="mw-surface rounded-[22px] p-6 sm:p-8 text-[16px] sm:text-[17px] leading-[1.68] text-[var(--mw-ink)]">
          {article.answer}
        </div>
      </article>

      {related.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-[var(--mw-border)]">
          <h2 className="text-[16px] font-semibold text-[var(--mw-ink)]">
            More in {article.category}
          </h2>
          <ul className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/help/${r.categorySlug}/${r.slug}`}
                  className="py-4 flex items-center justify-between gap-4 text-[14.5px] text-[var(--mw-ink)] hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)] transition-colors"
                >
                  <span>{r.question}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[var(--mw-ink-subtle)]" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/support"
          className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium"
        >
          Contact support
        </Link>
        <Link
          href="/help"
          className="inline-flex items-center justify-center min-h-[42px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium"
        >
          Browse all help topics
        </Link>
      </div>
    </div>
  );
}
