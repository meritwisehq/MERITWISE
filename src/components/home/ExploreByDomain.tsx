"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryDTO, CourseDTO } from "@/lib/data/catalogue-source";
import { GoldAccent } from "@/components/brand/GoldAccent";
import { cn } from "@/lib/utils";

interface DomainVisualConfig {
  image: string;
  lightBg: string;
  darkBg: string;
  accent: string;
}

/** Visual themes keyed to real database slugs. Fallback handles newly added domains gracefully. */
const DOMAIN_VISUALS: Record<string, DomainVisualConfig> = {
  technology: {
    image: "/images/domains/technology.webp",
    lightBg: "#E7EDF1",
    darkBg: "#1A2127",
    accent: "#BD9953",
  },
  "electronics-semiconductors": {
    image: "/images/domains/electronics-semiconductors.webp",
    lightBg: "#E2E9E1",
    darkBg: "#19201A",
    accent: "#BD9953",
  },
  "core-engineering": {
    image: "/images/domains/electronics-semiconductors.webp",
    lightBg: "#E2E9E1",
    darkBg: "#19201A",
    accent: "#BD9953",
  },
  "business-management": {
    image: "/images/domains/business-management.webp",
    lightBg: "#F1E9DC",
    darkBg: "#211C16",
    accent: "#BD9953",
  },
  business: {
    image: "/images/domains/business-management.webp",
    lightBg: "#F1E9DC",
    darkBg: "#211C16",
    accent: "#BD9953",
  },
};

const FALLBACK_VISUAL: DomainVisualConfig = {
  image: "/images/domains/business-management.webp",
  lightBg: "#F2EFE9",
  darkBg: "#1B1A18",
  accent: "#BD9953",
};

interface DomainCardItem {
  slug: string;
  name: string;
  count: number;
  visual: DomainVisualConfig;
  hasCustomImage: boolean;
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
    el.style.setProperty("--rx", `${(-ny * 4.2).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * 4.6).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: index * 0.09,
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
            "--mw-dom-bg-light": item.visual.lightBg,
            "--mw-dom-bg-dark": item.visual.darkBg,
          } as React.CSSProperties
        }
        className={cn(
          "group relative flex overflow-hidden rounded-[28px] sm:rounded-[32px] border border-black/[0.05] dark:border-white/[0.08]",
          "bg-[var(--mw-dom-bg-light)] dark:bg-[var(--mw-dom-bg-dark)]",
          "shadow-[0_14px_38px_-18px_rgba(17,16,14,0.14)] hover:shadow-[0_24px_54px_-18px_rgba(17,16,14,0.22)] dark:shadow-[0_18px_46px_-18px_rgba(0,0,0,0.62)]",
          "transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 active:scale-[0.988]",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mw-gold)]",
          "[transform:perspective(1100px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]",
          wide
            ? "flex-col md:flex-row md:items-center min-h-[340px] sm:min-h-[390px]"
            : "flex-col justify-between min-h-[380px] sm:min-h-[420px]"
        )}
      >
        {/* Sculptural 3D visual zone */}
        <div
          className={cn(
            "relative flex items-center justify-center overflow-hidden",
            wide ? "w-full md:w-[54%] aspect-[16/10] md:aspect-auto md:self-stretch p-6 sm:p-10" : "w-full h-[250px] sm:h-[280px] p-6 sm:p-8"
          )}
        >
          <div className="relative w-full h-full flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
            {item.hasCustomImage ? (
              <Image
                src={item.visual.image}
                alt=""
                fill
                sizes={wide ? "(max-width: 767px) 92vw, 52vw" : "(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 30vw"}
                className="object-contain dark:brightness-[0.92] dark:contrast-[1.04]"
              />
            ) : (
              <div className="w-24 h-24 rounded-full border border-[var(--mw-gold)]/40 bg-[var(--mw-gold)]/10" />
            )}
          </div>
        </div>

        {/* Lower editorial text & circular glass arrow */}
        <div
          className={cn(
            "relative z-10 flex items-end justify-between gap-4",
            wide ? "flex-1 p-7 sm:p-12 md:items-center md:flex-col md:items-start md:gap-8" : "px-7 pb-7 pt-2 sm:px-8 sm:pb-8"
          )}
        >
          <div className="space-y-1.5 min-w-0">
            <h3
              className={cn(
                "font-editorial font-normal leading-[1.08] tracking-[-0.02em] text-[var(--mw-ink)]",
                wide ? "text-[34px] sm:text-[44px]" : "text-[28px] sm:text-[32px]"
              )}
            >
              {item.name}
            </h3>
            <p className="text-[14.5px] font-medium tabular text-[var(--mw-ink-muted)]">
              {item.count} {item.count === 1 ? "course" : "courses"}
            </p>
          </div>

          <span
            className="w-11 h-11 rounded-full shrink-0 border border-black/10 dark:border-white/15 bg-white/75 dark:bg-white/10 backdrop-blur-md flex items-center justify-center text-[var(--mw-ink)] transition-all duration-300 group-hover:bg-[#E6C987] group-hover:border-[#BD9953]/70 group-hover:text-[#111111]"
            aria-hidden="true"
          >
            <ArrowUpRight
              className="w-[18px] h-[18px] transition-transform duration-300 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              strokeWidth={1.75}
            />
          </span>
        </div>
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
      const matched = DOMAIN_VISUALS[cat.slug];
      return {
        slug: cat.slug,
        name: cat.name,
        count,
        visual: matched ?? FALLBACK_VISUAL,
        hasCustomImage: Boolean(matched),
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
        className="space-y-3 mb-10 sm:mb-14 max-w-[640px]"
      >
        <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Discover your interests
        </p>
        <h2
          id="explore-domain-heading"
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.04] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 4.6vw, 64px)" }}
        >
          Explore by <em className="italic">domain</em>
          <GoldAccent variant="punctuation" className="text-[var(--mw-gold)]" />
        </h2>
        <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[480px]">
          Find the right course for your interests and professional goals.
        </p>
      </motion.div>

      <div
        className={cn(
          "grid gap-6 sm:gap-8",
          domains.length === 1
            ? "grid-cols-1 max-w-[820px]"
            : domains.length === 2
              ? "grid-cols-1 md:grid-cols-2 max-w-[960px]"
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
