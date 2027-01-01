"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryDTO, CourseDTO } from "@/lib/data/catalogue-source";
import { GoldAccent } from "@/components/brand/GoldAccent";
import { cn } from "@/lib/utils";

interface DomainThemeConfig {
  lightBg: string;
  darkBg: string;
  accent: string;
}

/** Surface tones keyed to real database slugs. Images are managed exclusively by admin via categories.image_url. */
const DOMAIN_THEMES: Record<string, DomainThemeConfig> = {
  technology: {
    lightBg: "#D8E0E4",
    darkBg: "#1A2127",
    accent: "#BD9953",
  },
  "electronics-semiconductors": {
    lightBg: "#CED4CE",
    darkBg: "#19201A",
    accent: "#BD9953",
  },
  "core-engineering": {
    lightBg: "#CED4CE",
    darkBg: "#19201A",
    accent: "#BD9953",
  },
  "business-management": {
    lightBg: "#E3DBD0",
    darkBg: "#211C16",
    accent: "#BD9953",
  },
  business: {
    lightBg: "#E3DBD0",
    darkBg: "#211C16",
    accent: "#BD9953",
  },
};

const FALLBACK_THEME: DomainThemeConfig = {
  lightBg: "#E8E2D8",
  darkBg: "#1B1A18",
  accent: "#BD9953",
};

interface DomainCardItem {
  slug: string;
  name: string;
  description: string;
  schoolName: string | null;
  imageUrl: string | null;
  count: number;
  theme: DomainThemeConfig;
}

function DomainCard({
  item,
  index,
  wide = false,
}: {
  item: DomainCardItem;
  index: number;
  wide?: boolean;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const maxRx = wide ? 2.4 : 4;
    const maxRy = wide ? 2.8 : 4.4;
    el.style.setProperty("--rx", `${(-ny * maxRx).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * maxRy).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const indexLabel = String(index + 1).padStart(2, "0");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(wide && "w-full")}
    >
      <Link
        ref={cardRef}
        href={`/courses/${encodeURIComponent(item.slug)}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          {
            "--mw-dom-bg-light": item.theme.lightBg,
            "--mw-dom-bg-dark": item.theme.darkBg,
          } as React.CSSProperties
        }
        className={cn(
          "group relative overflow-hidden rounded-[28px] sm:rounded-[34px]",
          "bg-[var(--mw-dom-bg-light)] dark:bg-[var(--mw-dom-bg-dark)]",
          "border border-black/[0.06] dark:border-white/[0.09]",
          "ring-1 ring-inset ring-white/45 dark:ring-white/[0.06]",
          "shadow-[0_18px_46px_-22px_rgba(17,16,14,0.16)] hover:shadow-[0_28px_64px_-22px_rgba(17,16,14,0.24)] dark:shadow-[0_20px_52px_-20px_rgba(0,0,0,0.68)]",
          "transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 active:scale-[0.992]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mw-gold)]",
          "[transform:perspective(1200px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]",
          wide
            ? item.imageUrl
              ? "grid grid-cols-1 md:grid-cols-12 min-h-[380px] sm:min-h-[440px] lg:min-h-[480px]"
              : "flex flex-col justify-between min-h-[260px] sm:min-h-[300px]"
            : "flex flex-col justify-between min-h-[390px] sm:min-h-[430px]"
        )}
      >
        {/* Seamless full-bleed admin-uploaded visual zone */}
        {item.imageUrl ? (
          <div
            className={cn(
              "relative overflow-hidden",
              wide
                ? "md:col-span-7 aspect-[16/10] md:aspect-auto md:min-h-full"
                : "w-full h-[265px] sm:h-[295px]"
            )}
          >
            <Image
              src={item.imageUrl}
              alt=""
              fill
              sizes={
                wide
                  ? "(max-width: 767px) 100vw, 58vw"
                  : "(max-width: 767px) 100vw, (max-width: 1023px) 48vw, 32vw"
              }
              className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] dark:brightness-[0.84] dark:contrast-[1.05] dark:saturate-[0.92]"
            />

            {/* Directional dissolve mask blending artwork seamlessly into card surface */}
            {wide ? (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 md:hidden bg-gradient-to-t from-[var(--mw-dom-bg-light)] dark:from-[var(--mw-dom-bg-dark)] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-36 lg:w-48 bg-gradient-to-l from-[var(--mw-dom-bg-light)] via-[var(--mw-dom-bg-light)]/75 dark:from-[var(--mw-dom-bg-dark)] dark:via-[var(--mw-dom-bg-dark)]/80 to-transparent"
                />
              </>
            ) : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--mw-dom-bg-light)] via-[var(--mw-dom-bg-light)]/60 dark:from-[var(--mw-dom-bg-dark)] dark:via-[var(--mw-dom-bg-dark)]/70 to-transparent"
              />
            )}
          </div>
        ) : !wide ? (
          <div className="px-7 pt-7 sm:px-8 sm:pt-8 flex items-center gap-2.5 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[var(--mw-ink-muted)]">
            <span className="tabular">{indexLabel}</span>
            <GoldAccent variant="bullet" className="text-[var(--mw-gold)] h-[5px]" />
            <span className="truncate">{item.schoolName || "Domain"}</span>
          </div>
        ) : null}

        {/* Minimal editorial content panel */}
        {wide ? (
          <div
            className={cn(
              "relative z-10 flex flex-col justify-between gap-8 p-7 sm:p-10 lg:p-14",
              item.imageUrl ? "md:col-span-5" : "w-full"
            )}
          >
            <div className="flex items-center gap-2.5 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[var(--mw-ink-muted)]">
              <span className="tabular">{indexLabel}</span>
              <GoldAccent variant="bullet" className="text-[var(--mw-gold)] h-[5px]" />
              <span className="truncate">{item.schoolName || "Domain"}</span>
            </div>

            <div className="space-y-3.5 max-w-[380px]">
              <h3
                className="font-editorial font-normal leading-[1.03] tracking-[-0.025em] text-[var(--mw-ink)]"
                style={{ fontSize: "clamp(38px, 4.1vw, 56px)" }}
              >
                {item.name}
              </h3>
              {item.description && (
                <p className="text-[15px] sm:text-[15.5px] leading-[1.6] text-[var(--mw-ink-muted)] line-clamp-3">
                  {item.description}
                </p>
              )}
            </div>

            <div className="pt-6 border-t border-black/[0.08] dark:border-white/[0.1] flex items-center justify-between gap-4">
              <span className="text-[14.5px] font-medium tabular text-[var(--mw-ink-muted)]">
                {item.count} {item.count === 1 ? "course" : "courses"}
              </span>

              <div className="inline-flex items-center gap-3.5">
                <span className="text-[14px] font-medium text-[var(--mw-ink)] transition-opacity duration-300 opacity-85 group-hover:opacity-100">
                  Explore
                </span>
                <span
                  className="w-11 h-11 rounded-full shrink-0 border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/10 backdrop-blur-md flex items-center justify-center text-[var(--mw-ink)] transition-all duration-300 group-hover:bg-[#E6C987] group-hover:border-[#BD9953]/70 group-hover:text-[#111111]"
                  aria-hidden="true"
                >
                  <ArrowUpRight
                    className="w-[18px] h-[18px] transition-transform duration-300 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                    strokeWidth={1.75}
                  />
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex items-end justify-between gap-4 px-7 pb-7 pt-2 sm:px-8 sm:pb-8">
            <div className="space-y-1.5 min-w-0">
              <h3 className="font-editorial font-normal leading-[1.08] tracking-[-0.02em] text-[28px] sm:text-[32px] text-[var(--mw-ink)]">
                {item.name}
              </h3>
              <p className="text-[14px] font-medium tabular text-[var(--mw-ink-muted)]">
                {item.count} {item.count === 1 ? "course" : "courses"}
              </p>
            </div>

            <span
              className="w-11 h-11 rounded-full shrink-0 border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/10 backdrop-blur-md flex items-center justify-center text-[var(--mw-ink)] transition-all duration-300 group-hover:bg-[#E6C987] group-hover:border-[#BD9953]/70 group-hover:text-[#111111]"
              aria-hidden="true"
            >
              <ArrowUpRight
                className="w-[18px] h-[18px] transition-transform duration-300 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                strokeWidth={1.75}
              />
            </span>
          </div>
        )}
      </Link>
    </motion.div>
  );
}

interface ExploreByDomainProps {
  categories: readonly CategoryDTO[];
  courses: readonly CourseDTO[];
}

/**
 * 100% database-driven "Explore by domain." editorial showcase.
 * Counts strictly distinct published courses and hides empty domains automatically.
 * Returns null when zero eligible domains exist.
 */
export function ExploreByDomain({ categories, courses }: ExploreByDomainProps) {
  const countsBySlug = new Map<string, number>();
  for (const c of courses) {
    if (c.status !== "published") continue;
    if (!c.categorySlug) continue;
    countsBySlug.set(c.categorySlug, (countsBySlug.get(c.categorySlug) ?? 0) + 1);
  }

  const domains: DomainCardItem[] = categories
    .map((cat) => {
      const count = countsBySlug.get(cat.slug) ?? 0;
      return {
        slug: cat.slug,
        name: cat.name,
        description: cat.description ?? "",
        schoolName: cat.schoolName ?? null,
        imageUrl: cat.imageUrl ?? null,
        count,
        theme: DOMAIN_THEMES[cat.slug] ?? FALLBACK_THEME,
      };
    })
    .filter((d) => d.count > 0);

  if (domains.length === 0) return null;

  return (
    <section
      className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28 border-t border-[var(--mw-border)]"
      aria-labelledby="explore-domain-heading"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 sm:mb-14"
      >
        <div className="space-y-3 max-w-[640px]">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.22em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            Discover your interests
          </p>
          <h2
            id="explore-domain-heading"
            className="font-editorial font-normal tracking-[-0.025em] leading-[1.04] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(38px, 4.6vw, 64px)" }}
          >
            Explore by <em className="italic">domain</em>
            <GoldAccent variant="punctuation" className="text-[var(--mw-gold)] ml-[0.015em]" />
          </h2>
        </div>

        <p className="text-[15.5px] sm:text-[16.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[360px] md:text-right">
          Find the right course for your interests and professional goals.
        </p>
      </motion.div>

      <div
        className={cn(
          "grid gap-6 sm:gap-8",
          domains.length === 1
            ? "grid-cols-1"
            : domains.length === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        )}
      >
        {domains.map((domain, idx) => (
          <DomainCard
            key={domain.slug}
            item={domain}
            index={idx}
            wide={domains.length === 1}
          />
        ))}
      </div>
    </section>
  );
}
