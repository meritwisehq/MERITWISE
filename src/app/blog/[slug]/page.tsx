import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { BRAND, PRODUCTION_ORIGIN } from "@/lib/constants";
import {
  BLOG_POSTS,
  formatJournalDate,
  getBlogPostBySlug,
  getRelatedPosts,
} from "@/lib/data/blog-posts";
import { CopyArticleLinkButton } from "@/components/blog/CopyArticleLinkButton";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: "Article not found" };
  }
  const canonicalUrl = `${PRODUCTION_ORIGIN}/blog/${post.slug}`;
  const ogImages = post.coverImage
    ? [{ url: `${PRODUCTION_ORIGIN}${post.coverImage}`, alt: post.coverAlt ?? post.title }]
    : undefined;

  return {
    title: post.title,
    description: post.standfirst,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: BRAND.name,
      title: post.title,
      description: post.standfirst,
      publishedTime: post.publishedAt,
      modifiedTime: post.publishedAt,
      section: post.desk,
      authors: [post.author],
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.standfirst,
      images: post.coverImage ? [`${PRODUCTION_ORIGIN}${post.coverImage}`] : undefined,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post.slug, post.desk, 3);
  const articleUrl = `${PRODUCTION_ORIGIN}/blog/${post.slug}`;
  const wordCount = post.sections
    .flatMap((s) => s.paragraphs)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${articleUrl}#article`,
        headline: post.title,
        description: post.standfirst,
        url: articleUrl,
        mainEntityOfPage: articleUrl,
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        articleSection: post.desk,
        inLanguage: "en-IN",
        wordCount,
        timeRequired: `PT${post.readTimeMinutes}M`,
        image: post.coverImage ? [`${PRODUCTION_ORIGIN}${post.coverImage}`] : undefined,
        author: {
          "@type": "Organization",
          name: post.author,
        },
        publisher: {
          "@type": "Organization",
          "@id": `${PRODUCTION_ORIGIN}/#organization`,
          name: BRAND.name,
          logo: {
            "@type": "ImageObject",
            url: `${PRODUCTION_ORIGIN}/brand/icon-512.png`,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: PRODUCTION_ORIGIN },
          { "@type": "ListItem", position: 2, name: "Journal", item: `${PRODUCTION_ORIGIN}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: articleUrl },
        ],
      },
    ],
  };

  return (
    <article className="bg-[var(--mw-bg)] text-[var(--mw-ink)] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Top editorial breadcrumb bar */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-8 sm:pt-12">
        <div className="border-t-2 border-[var(--mw-ink)] pt-4 pb-4 border-b border-b-[var(--mw-border)] flex items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-ink)] hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            MERITWISE Journal
          </Link>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            {post.desk}
          </span>
        </div>
      </div>

      {/* Article Header */}
      <header className="mx-auto max-w-[920px] px-5 sm:px-8 pt-10 sm:pt-14 pb-8 text-center space-y-5">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <span>{post.desk}</span>
          <span className="text-[var(--mw-ink-subtle)]">·</span>
          <span className="text-[var(--mw-ink-subtle)] font-normal tracking-normal normal-case inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {post.readTimeMinutes} min read
          </span>
        </div>

        <h1 className="font-[family-name:var(--font-serif)] font-normal text-[clamp(2.25rem,5vw,4rem)] leading-[1.03] tracking-[-0.02em] text-[var(--mw-ink)]">
          {post.title}
        </h1>

        <p className="font-[family-name:var(--font-serif)] italic text-[clamp(1.2rem,2.2vw,1.5rem)] leading-[1.42] text-[var(--mw-ink-muted)] max-w-[64ch] mx-auto">
          {post.standfirst}
        </p>

        <div className="pt-6 border-t border-[var(--mw-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
          <div>
            <p className="text-[13.5px] font-semibold text-[var(--mw-ink)]">
              By {post.author}
            </p>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">
              {post.authorRole} · Published {formatJournalDate(post.publishedAt)}
            </p>
          </div>
          <CopyArticleLinkButton />
        </div>
      </header>

      {/* Feature Cover Image (if available) */}
      {post.coverImage && (
        <figure className="mx-auto max-w-[1160px] px-5 sm:px-8 pb-10">
          <div className="overflow-hidden bg-[var(--mw-bg-alt)] aspect-[16/9]">
            <img
              src={post.coverImage}
              alt={post.coverAlt ?? post.title}
              className="w-full h-full object-cover"
            />
          </div>
          {post.coverCaption && (
            <figcaption className="mt-2.5 text-[12px] text-[var(--mw-ink-subtle)] border-b border-[var(--mw-border)] pb-3">
              {post.coverCaption}
            </figcaption>
          )}
        </figure>
      )}

      {/* Article Body */}
      <div className="mx-auto max-w-[680px] px-5 sm:px-8 py-6 space-y-10">
        {/* Key Takeaways Box */}
        <aside className="border-t-2 border-[var(--mw-gold)] bg-[var(--mw-surface)] border-x border-b border-x-[var(--mw-border)] border-b-[var(--mw-border)] p-6 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            Key Takeaways
          </p>
          <ul className="space-y-2.5 text-[14.5px] leading-[1.55] text-[var(--mw-ink-muted)]">
            {post.takeaways.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--mw-gold)] shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Sections */}
        {post.sections.map((section, sectionIdx) => (
          <section key={section.heading ?? sectionIdx} className="space-y-5">
            {section.heading && (
              <h2 className="font-[family-name:var(--font-serif)] text-[clamp(1.65rem,2.6vw,2.15rem)] leading-[1.12] tracking-[-0.015em] text-[var(--mw-ink)] pt-2">
                {section.heading}
              </h2>
            )}
            {section.paragraphs.map((paragraph, pIdx) => (
              <p
                key={pIdx}
                className={
                  sectionIdx === 0 && pIdx === 0
                    ? "text-[17.5px] leading-[1.72] text-[var(--mw-ink)] first-letter:font-[family-name:var(--font-masthead)] first-letter:text-[3.4rem] first-letter:leading-[0.82] first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[var(--mw-ink)]"
                    : "text-[16.5px] leading-[1.76] text-[var(--mw-ink)]/90"
                }
              >
                {paragraph}
              </p>
            ))}
            {section.pullQuote && (
              <blockquote className="my-8 pl-6 border-l-2 border-[var(--mw-gold)] py-1">
                <p className="font-[family-name:var(--font-serif)] italic text-[clamp(1.35rem,2.4vw,1.75rem)] leading-[1.3] text-[var(--mw-ink)]">
                  “{section.pullQuote}”
                </p>
              </blockquote>
            )}
          </section>
        ))}

        {/* Editorial Sign-off */}
        <div className="pt-8 mt-8 border-t border-[var(--mw-border-strong)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <MeritwiseAccent className="h-[8px] w-auto" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink-subtle)]">
              End of essay · MERITWISE Journal
            </span>
          </div>
          <Link
            href="/courses"
            className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:underline underline-offset-4"
          >
            Explore courses
          </Link>
        </div>
      </div>

      {/* Related Stories */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 mt-10 border-t border-[var(--mw-border-strong)]">
        <div className="flex items-center justify-between border-b border-[var(--mw-ink)] pb-2 mb-8">
          <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink)]">
            Continue Reading
          </h2>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--mw-ink)] hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
          >
            All articles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/blog/${item.slug}`}
              className="group space-y-2.5 border-t border-[var(--mw-border)] pt-4"
            >
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {item.desk} · {item.readTimeMinutes} min
              </p>
              <h3 className="font-[family-name:var(--font-serif)] text-[22px] leading-[1.15] text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] dark:group-hover:text-[var(--mw-champagne)] transition-colors">
                {item.title}
              </h3>
              <p className="text-[13.5px] leading-[1.55] text-[var(--mw-ink-muted)] line-clamp-2">
                {item.standfirst}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
