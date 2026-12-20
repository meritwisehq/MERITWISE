"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

const BrandSculpture3D = dynamic(
  () => import("@/components/brand/BrandSculpture3D").then((m) => m.BrandSculpture3D),
  { ssr: false }
);

interface SignatureHeroProps {
  variant?: "crystal" | "architectural" | "cropped";
  skipIntro?: boolean;
}

const SESSION_KEY = "mw-hero-intro-seen";

export function SignatureHero({ variant = "crystal", skipIntro = false }: SignatureHeroProps) {
  const { resolved } = useTheme();
  const heroRef = useRef<HTMLElement>(null);
  const [playIntro, setPlayIntro] = useState(!skipIntro);

  useEffect(() => {
    if (skipIntro) return;
    try {
      const seen = sessionStorage.getItem(SESSION_KEY);
      if (seen === "1") {
        setPlayIntro(false);
      } else {
        sessionStorage.setItem(SESSION_KEY, "1");
      }
    } catch {
      // sessionStorage unavailable
    }
  }, [skipIntro]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.12]);
  const sculptureY = useTransform(scrollYProgress, [0, 1], [0, -26]);
  const sculptureScale = useTransform(scrollYProgress, [0, 1], [1, 0.97]);

  const isCropped = variant === "cropped";

  return (
    <section
      ref={heroRef}
      className="relative w-full min-h-[calc(100svh-8px)] lg:min-h-[90svh] mw-hero-studio overflow-x-clip flex flex-col justify-between"
      aria-label="Welcome to MERITWISE"
    >
      {/* Full-bleed desktop sculpture canvas — integrated directly into hero background, zero box/frame */}
      <motion.div
        style={{ y: sculptureY, scale: sculptureScale }}
        initial={playIntro ? { opacity: 0, scale: 0.97, y: 14 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, delay: playIntro ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }}
        className={
          isCropped
            ? "pointer-events-none hidden lg:block absolute inset-y-0 right-[-8%] w-[62%] max-w-[1040px] z-0"
            : "pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[58%] max-w-[960px] z-0"
        }
        aria-hidden="true"
      >
        <BrandSculpture3D theme={resolved} variant={variant} />
      </motion.div>

      {/* Main editorial grid */}
      <div className="relative z-10 flex-1 w-full mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-[88px] sm:pt-[96px] lg:pt-[84px] pb-6 flex items-center">
        <div className="flex flex-col justify-center">
          <motion.div
            style={{ y: textY, opacity: textOpacity }}
            className="max-w-[660px] lg:max-w-[560px] xl:max-w-[640px]"
          >
            <h1
              className="font-medium text-[var(--mw-ink)] tracking-[-0.052em] leading-[0.98] text-balance"
              style={{
                fontSize: isCropped
                  ? "clamp(44px, 8.2vw, 126px)"
                  : "clamp(44px, 6.8vw, 112px)",
              }}
            >
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  initial={playIntro ? { y: "105%", opacity: 0 } : false}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.52, delay: playIntro ? 0.08 : 0, ease: [0.22, 1, 0.36, 1] }}
                >
                  Learn smarter.
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block"
                  initial={playIntro ? { y: "105%", opacity: 0 } : false}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.52, delay: playIntro ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }}
                >
                  Achieve more
                  <span className="text-[var(--mw-gold)]">.</span>
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={playIntro ? { opacity: 0, y: 12 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: playIntro ? 0.42 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 sm:mt-8 max-w-[490px] text-[16.5px] sm:text-[18.5px] leading-[1.58] text-[var(--mw-ink-muted)] tracking-[-0.01em]"
            >
              Build practical skills through structured, self-paced courses. Complete your
              assessment and earn a verifiable professional certificate.
            </motion.p>

            <motion.div
              initial={playIntro ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: playIntro ? 0.5 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 sm:mt-10 flex flex-wrap items-center gap-6 sm:gap-8"
            >
              <Link
                href="/courses"
                className="group inline-flex items-center justify-center gap-2.5 h-[54px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-medium tracking-[-0.01em] transition-transform duration-150 ease-out hover:opacity-92 active:scale-[0.985]"
              >
                <span>Explore courses</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                  strokeWidth={1.8}
                />
              </Link>

              <Link
                href="/how-it-works"
                className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[var(--mw-ink)]"
              >
                <span className="mw-link-underline">How it works</span>
              </Link>
            </motion.div>

            <motion.p
              initial={playIntro ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: playIntro ? 0.6 : 0 }}
              className="mt-5 text-[13.5px] text-[var(--mw-ink-subtle)]"
            >
              One payment. Complete course access. Certification upon passing.
            </motion.p>
          </motion.div>

          {/* Mobile & Tablet sculpture — sits transparently below primary action */}
          <motion.div
            initial={playIntro ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: playIntro ? 0.32 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden relative w-[calc(100%+2.5rem)] -mx-5 sm:w-[calc(100%+4rem)] sm:-mx-8 h-[240px] sm:h-[340px] mt-4 pointer-events-none"
            aria-hidden="true"
          >
            <BrandSculpture3D theme={resolved} variant={variant} />
          </motion.div>
        </div>
      </div>

      {/* Crisp bottom architectural strip — anchors hero tightly with scroll cue */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-5">
        <div className="pt-4 border-t border-[var(--mw-border)]/80 flex items-center justify-between gap-4 text-[13px] text-[var(--mw-ink-subtle)]">
          <a
            href="#discover-heading"
            className="inline-flex items-center gap-2 hover:text-[var(--mw-ink)] transition-colors"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Scroll to explore</span>
          </a>
          <span className="hidden sm:inline">All-inclusive · Self-paced · Verifiable</span>
        </div>
      </div>
    </section>
  );
}
