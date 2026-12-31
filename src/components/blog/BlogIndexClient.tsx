"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, ShieldCheck, X } from "lucide-react";
import {
  BLOG_DESKS,
  formatJournalDate,
  type BlogDesk,
  type BlogPost,
} from "@/lib/data/blog-posts";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { cn } from "@/lib/utils";

function EditorialCoverPlate({
  post,
  aspect = "aspect-[16/10]",
  priority = false,
}: {
  post: BlogPost;
  aspect?: string;
  priority?: boolean;
}) {
  if (post.coverImage) {
    return (
      <div className={cn("relative w-full overflow-hidden bg-[var(--mw-bg-alt)]", aspect)}>
        <img
          src={post.coverImage}
          alt={post.coverAlt ?? post.title}
          loading={priority ? "eager" : "lazy"}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border border-[var(--mw-border)] bg-[#0F0F0E] dark:bg-[#141413] flex flex-col justify-between p-6 sm:p-7",
        aspect
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#E8D5A3]">
          {post.desk}
        </span>
        <MeritwiseAccent className="h-[8px] w-auto opacity-85" />
      </div>
      <div className="flex items-end justify-between gap-4">
        <span className="font-[family-name:var(--font-masthead)] text-[clamp(2.6rem,5vw,4.5rem)] leading-[0.88] tracking-[-0.03em] text-[#F7F7F5]/92 select-none">
          {post.coverMonogram ?? "MW"}
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-[#BD9953]/70 to-transparent mb-2" />
      </div>
    </div>
  );
}

export function BlogIndexClient({ posts }: { posts: readonly BlogPost[] }) {
  const [activeDesk, setActiveDesk] = useState<BlogDesk | "All">("All");
  const [query, setQuery] = useState("");

  const trimmedQuery = query.trim().toLowerCase();
  const isFiltered = activeDesk !== "All" || trimmedQuery.length > 0;

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const deskMatch = activeDesk === "All" || post.desk === activeDesk;
      if (!deskMatch) return false;
      if (!trimmedQuery) return true;
      return (
        post.title.toLowerCase().includes(trimmedQuery) ||
        post.standfirst.toLowerCase().includes(trimmedQuery) ||
        post.desk.toLowerCase().includes(trimmedQuery) ||
        post.author.toLowerCase().includes(trimmedQuery)
      );
    });
  }, [posts, activeDesk, trimmedQuery]);

  const leadPost = useMemo(
    () => posts.find((p) => p.featured) ?? posts[0],
    [posts]
  );

  const editorsPicks = useMemo(
    () => posts.filter((p) => p.slug !== leadPost?.slug && p.editorsPick).slice(0, 3),
    [posts, leadPost]
  );

  const mostRead = useMemo(
    () =>
      [...posts]
        .filter((p) => typeof p.mostReadRank === "number")
        .sort((a, b) => (a.mostReadRank ?? 99) - (b.mostReadRank ?? 99))
        .slice(0, 5),
    [posts]
  );

  const archivePosts = useMemo(() => {
    if (isFiltered) return filteredPosts;
    const pickedSlugs = new Set([leadPost?.slug, ...editorsPicks.map((p) => p.slug)]);
    return posts.filter((p) => !pickedSlugs.has(p.slug));
  }, [posts, filteredPosts, isFiltered, leadPost, editorsPicks]);

  return (
    <div className="bg-[var(--mw-bg)] text-[var(--mw-ink)] min-h-screen">
      {/* Forbes-inspired MERITWISE Journal Masthead */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-8 sm:pt-12">
        <div className="border-t-2 border-[var(--mw-ink)] pt-4 pb-6 border-b border-b-[var(--mw-border-strong)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink-subtle)] mb-5">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--mw-gold)]" />
              MERITWISE Journal
            </span>
            <span>Careers · Technology · Design · Data · Certification</span>
            <span>India Edition · 2027</span>
          </div>

          <div className="text-center py-2 sm:py-4">
            <h1 className="font-[family-name:var(--font-masthead)] font-normal uppercase tracking-[0.04em] leading-[0.95] text-[clamp(2.4rem,6.6vw,5.25rem)] text-[var(--mw-ink)]">
              MERITWISE
            </h1>
            <p className="mt-2.5 font-[family-name:var(--font-serif)] italic text-[clamp(1.15rem,2vw,1.5rem)] text-[var(--mw-ink-muted)] tracking-[-0.01em]">
              The Journal on Verified Skills, Craft &amp; Modern Careers
            </p>
          </div>
        </div>

        {/* Desk navigation & inline search bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 border-b border-[var(--mw-border-strong)]">
          <nav
            aria-label="Journal desks"
            className="flex items-center gap-1 overflow-x-auto overflow-y-hidden -mx-1 px-1"
          >
            {(["All", ...BLOG_DESKS] as const).map((desk) => {
              const active = activeDesk === desk;
              return (
                <button
                  key={desk}
                  type="button"
                  onClick={() => setActiveDesk(desk)}
                  className={cn(
                    "relative h-[48px] px-3.5 inline-flex items-center text-[12px] leading-none font-semibold uppercase tracking-[0.11em] whitespace-nowrap transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--mw-gold)]/60",
                    active
                      ? "text-[var(--mw-ink)]"
                      : "text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  {desk}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="block absolute left-3.5 right-3.5 bottom-0 h-[2px] bg-[var(--mw-gold)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="w-full md:w-[260px] shrink-0 pb-3 md:pb-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles…"
                aria-label="Search journal articles"
                className="w-full h-[36px] pl-9 pr-8 border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none focus:border-[var(--mw-gold)] transition-colors"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear article search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Hero Lead Cover Story + Editors' Picks Rail (shown on unfiltered view) */}
      {!isFiltered && leadPost && (
        <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-8 sm:pt-10 pb-12 border-b border-[var(--mw-border)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Lead Story */}
            <article className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-[var(--mw-border)]">
              <Link href={`/blog/${leadPost.slug}`} className="group block space-y-5">
                <EditorialCoverPlate post={leadPost} aspect="aspect-[16/9]" priority />
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
                    <span className="text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      Cover Story · {leadPost.desk}
                    </span>
                    <span className="text-[var(--mw-ink-subtle)] font-normal tracking-normal normal-case inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {leadPost.readTimeMinutes} min read
                    </span>
                  </div>

                  <h2 className="font-[family-name:var(--font-serif)] font-normal text-[clamp(2rem,3.6vw,3.35rem)] leading-[1.04] tracking-[-0.02em] text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] dark:group-hover:text-[var(--mw-champagne)] transition-colors">
                    {leadPost.title}
                  </h2>

                  <p className="text-[16.5px] sm:text-[18px] leading-[1.55] text-[var(--mw-ink-muted)] max-w-[68ch]">
                    {leadPost.standfirst}
                  </p>

                  <div className="pt-2 flex items-center justify-between gap-4 border-t border-[var(--mw-border)] text-[12.5px] text-[var(--mw-ink-subtle)]">
                    <p>
                      By <span className="font-semibold text-[var(--mw-ink)]">{leadPost.author}</span>{" "}
                      <span className="mx-1.5">·</span> {leadPost.authorRole}{" "}
                      <span className="mx-1.5">·</span> {formatJournalDate(leadPost.publishedAt)}
                    </p>
                    <span className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-[var(--mw-ink)] group-hover:translate-x-0.5 transition-transform">
                      Read essay <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </article>

            {/* Right Rail: Editors' Picks */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--mw-ink)] pb-2">
                <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink)]">
                  Editors’ Picks
                </h3>
                <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] font-medium">
                  Featured
                </span>
              </div>

              <div className="divide-y divide-[var(--mw-border)]">
                {editorsPicks.map((post) => (
                  <article key={post.slug} className="py-5 first:pt-0 last:pb-0">
                    <Link href={`/blog/${post.slug}`} className="group block space-y-2.5">
                      <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                        <span>{post.desk}</span>
                        <span className="text-[var(--mw-ink-subtle)] font-normal tracking-normal normal-case">
                          · {post.readTimeMinutes} min
                        </span>
                      </div>
                      <h4 className="font-[family-name:var(--font-serif)] text-[24px] leading-[1.12] tracking-[-0.015em] text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] dark:group-hover:text-[var(--mw-champagne)] transition-colors">
                        {post.title}
                      </h4>
                      <p className="text-[14px] leading-[1.55] text-[var(--mw-ink-muted)] line-clamp-2">
                        {post.standfirst}
                      </p>
                      <p className="text-[12px] text-[var(--mw-ink-subtle)]">
                        By <span className="font-medium text-[var(--mw-ink)]">{post.author}</span> ·{" "}
                        {formatJournalDate(post.publishedAt)}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Main Archive Grid + Most Read Numbered Sidebar */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Stories Grid */}
          <div className={cn(isFiltered ? "lg:col-span-12" : "lg:col-span-8")}>
            <div className="flex items-center justify-between border-b border-[var(--mw-ink)] pb-2 mb-8">
              <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink)]">
                {isFiltered
                  ? `${activeDesk === "All" ? "Search Results" : activeDesk} (${filteredPosts.length})`
                  : "Latest Dispatches"}
              </h2>
              {isFiltered && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveDesk("All");
                    setQuery("");
                  }}
                  className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:underline underline-offset-4"
                >
                  Reset filter
                </button>
              )}
            </div>

            {archivePosts.length === 0 ? (
              <div className="py-16 text-center border border-[var(--mw-border)] bg-[var(--mw-surface)] px-6">
                <p className="font-[family-name:var(--font-serif)] text-[26px] text-[var(--mw-ink)]">
                  No articles match your filter
                </p>
                <p className="text-[14.5px] text-[var(--mw-ink-muted)] mt-2">
                  Try clearing the search query or switching to another editorial desk.
                </p>
              </div>
            ) : (
              <div
                className={cn(
                  "grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-12",
                  isFiltered && "lg:grid-cols-3"
                )}
              >
                {archivePosts.map((post) => (
                  <article key={post.slug} className="group flex flex-col">
                    <Link href={`/blog/${post.slug}`} className="flex flex-col h-full space-y-4">
                      <EditorialCoverPlate post={post} aspect="aspect-[16/10]" />
                      <div className="flex flex-col flex-1 space-y-2.5">
                        <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.16em]">
                          <span className="text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                            {post.desk}
                          </span>
                          <span className="text-[var(--mw-ink-subtle)] font-normal tracking-normal normal-case">
                            {post.readTimeMinutes} min read
                          </span>
                        </div>
                        <h3 className="font-[family-name:var(--font-serif)] text-[24px] leading-[1.12] tracking-[-0.015em] text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] dark:group-hover:text-[var(--mw-champagne)] transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-[14.5px] leading-[1.58] text-[var(--mw-ink-muted)] line-clamp-3 flex-1">
                          {post.standfirst}
                        </p>
                        <div className="pt-3 mt-auto border-t border-[var(--mw-border)] flex items-center justify-between text-[12px] text-[var(--mw-ink-subtle)]">
                          <span>
                            By <strong className="font-semibold text-[var(--mw-ink)]">{post.author}</strong>
                          </span>
                          <span>{formatJournalDate(post.publishedAt)}</span>
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Forbes-style Numbered Most Read Sidebar */}
          {!isFiltered && (
            <aside className="lg:col-span-4 lg:pl-8 lg:border-l lg:border-[var(--mw-border)] space-y-10">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--mw-ink)] pb-2 mb-2">
                  <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink)]">
                    Most Read
                  </h2>
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--mw-ink-subtle)]">
                    This week
                  </span>
                </div>

                <ol className="divide-y divide-[var(--mw-border)]">
                  {mostRead.map((post, idx) => (
                    <li key={post.slug} className="py-4">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="group grid grid-cols-[2.25rem_1fr] gap-3 items-start"
                      >
                        <span className="font-[family-name:var(--font-masthead)] text-[28px] leading-[0.9] text-[var(--mw-gold)] tabular-nums">
                          {idx + 1}
                        </span>
                        <div className="space-y-1">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
                            {post.desk}
                          </p>
                          <h3 className="font-[family-name:var(--font-serif)] text-[19px] leading-[1.18] text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] dark:group-hover:text-[var(--mw-champagne)] transition-colors">
                            {post.title}
                          </h3>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Compact Obsidian Credential Trust Promo */}
              <div className="bg-[#090909] text-[#F7F7F5] p-7 space-y-4 border border-white/[0.08]">
                <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E8D5A3]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#BD9953]" />
                  Public Verification
                </div>
                <h3 className="font-[family-name:var(--font-serif)] text-[26px] leading-[1.12]">
                  Every credential issued is permanently verifiable.
                </h3>
                <p className="text-[13.5px] leading-[1.6] text-[#B5B5B5]">
                  Check any MERITWISE Credential ID (<code className="text-[#E8D5A3]">MW-XXXX-XXXX-XXXX</code>) directly with no login required.
                </p>
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-2 pt-2 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[#E8D5A3] hover:text-white transition-colors"
                >
                  Open verifier <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </section>
    </div>
  );
}
