"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { EditorialFilm } from "./EditorialFilm";
import { HeroUpdatesRail } from "./HeroUpdatesRail";
import { HeroCertificatePeel } from "./HeroCertificatePeel";

interface SignatureHeroProps {
  variant?: "crystal" | "architectural" | "cropped";
  skipIntro?: boolean;
}

const SESSION_KEY = "mw-hero-intro-seen";
const MASTHEAD_LETTERS = "MERITWISE".split("");
const EASE = [0.22, 1, 0.36, 1] as const;

export function SignatureHero({ skipIntro = false }: SignatureHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const mastheadRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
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

  // Whisper-subtle directional embossed-ink illumination on the masthead
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !mastheadRef.current) return;
    const el = mastheadRef.current;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = ((cx - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((cy - rect.top) / Math.max(1, rect.height)) * 100;
      el.style.setProperty("--mw-ink-x", `${x.toFixed(1)}%`);
      el.style.setProperty("--mw-ink-y", `${y.toFixed(1)}%`);
    });
  }, []);

  // Differentiated native scroll choreography into the opening editorial spread
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const mastheadY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const mastheadOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.28]);
  const ruleOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.2]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 14]);
  const filmY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      aria-label="MERITWISE — Editorial Cover"
      className="relative w-full min-h-[100svh] lg:h-[100svh] lg:min-h-[680px] lg:max-h-[1120px] bg-[#F8F6F0] dark:bg-[#0A0A09] text-[#111110] dark:text-[#F5F3ED] mw-paper-grain border-b border-[#111110]/[0.09] dark:border-white/[0.09] flex flex-col justify-between overflow-x-clip"
    >
      {/* Barely perceptible natural illumination across warm uncoated porcelain paper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.72] dark:opacity-[0.08]"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 24%, #FCFBF7 0%, rgba(248, 246, 240, 0) 72%)",
        }}
      />

      {/* Inner Editorial Grid Frame */}
      <div className="relative z-10 w-full flex-1 flex flex-col justify-between mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-[84px] sm:pt-[96px] pb-6 sm:pb-7">
        {/* Optically Kerned Architectural Masthead */}
        <motion.div
          ref={mastheadRef}
          style={{ y: mastheadY, opacity: mastheadOpacity }}
          className="w-full py-3 sm:py-4 lg:py-2.5 text-center select-none shrink-0"
        >
          <div className="inline-flex flex-col items-end max-w-full">
            <div className="overflow-hidden inline-flex items-baseline justify-center">
              {MASTHEAD_LETTERS.map((letter, idx) => (
                <motion.span
                  key={`${letter}-${idx}`}
                  aria-hidden="true"
                  initial={playIntro ? { y: "106%", opacity: 0 } : false}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.78,
                    delay: playIntro ? 0.08 + idx * 0.028 : 0,
                    ease: EASE,
                  }}
                  className="font-masthead mw-masthead-ink font-medium uppercase leading-[0.83] tracking-[-0.03em] inline-block"
                  style={{
                    fontSize: "clamp(3.2rem, 13.8vw, 13.6rem)",
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </div>
            <motion.p
              style={{ opacity: ruleOpacity }}
              initial={playIntro ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: playIntro ? 0.3 : 0, ease: EASE }}
              className="mt-2.5 text-right text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#524F49] dark:text-[#B9B5AC] select-text"
            >
              A Product of{" "}
              <a
                href="https://axiomis.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#111110] dark:text-[#F5F3ED] hover:underline underline-offset-4 transition-colors"
              >
                AXIOMIS TECHNOLOGIES
              </a>
            </motion.p>
          </div>
          <span className="sr-only">MERITWISE — A Product of AXIOMIS TECHNOLOGIES</span>
        </motion.div>

        {/* Hairline divider drawing cleanly beneath masthead */}
        <motion.div
          style={{ opacity: ruleOpacity, transformOrigin: "left center" }}
          initial={playIntro ? { scaleX: 0, opacity: 0 } : false}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.72, delay: playIntro ? 0.34 : 0, ease: EASE }}
          className="w-full h-px bg-[#111110]/[0.12] dark:bg-white/[0.12] shrink-0"
          aria-hidden="true"
        />

        {/* Lower Editorial Composition: Headline (left) + Cinematic 16:9 Editorial Film (~55%, right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto py-6 sm:py-8 lg:py-4 shrink-0">
          {/* Left: Principal Cover Story & Primary CTA */}
          <motion.div
            style={{ y: headlineY }}
            className="lg:col-span-5 space-y-4 sm:space-y-5 order-1"
          >
            <h1
              className="font-wordmark font-semibold text-[#111110] dark:text-[#FCFBF8] leading-[0.95] tracking-[-0.03em]"
              style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.45rem)" }}
            >
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block"
                  initial={playIntro ? { y: "105%", opacity: 0 } : false}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.64, delay: playIntro ? 0.42 : 0, ease: EASE }}
                >
                  Knowledge.
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block"
                  initial={playIntro ? { y: "105%", opacity: 0 } : false}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.64, delay: playIntro ? 0.52 : 0, ease: EASE }}
                >
                  Earned with
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block italic font-medium text-[#242320] dark:text-[#EFEAE0]"
                  initial={playIntro ? { y: "105%", opacity: 0 } : false}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.68, delay: playIntro ? 0.64 : 0, ease: EASE }}
                >
                  distinction.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={playIntro ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: playIntro ? 0.78 : 0, ease: EASE }}
              className="max-w-[390px] text-[15px] sm:text-[15.5px] leading-[1.6] text-[#524F49] dark:text-[#B9B5AC]"
            >
              Curated courses. Rigorous assessments. Verifiable certifications.
            </motion.p>

            <motion.div
              initial={playIntro ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: playIntro ? 0.88 : 0, ease: EASE }}
              className="flex flex-wrap items-center gap-5 sm:gap-6 pt-1"
            >
              <Link
                href="/courses"
                className="mw-cover-cta group inline-flex items-center gap-3 h-[48px] px-7 rounded-full text-[14px] font-medium tracking-[0.015em]"
              >
                <span>Explore the courses</span>
                <ArrowUpRight
                  className="w-4 h-4 text-[#B49A62] dark:text-[#8A692F] transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.85}
                />
              </Link>

              <Link
                href="#how-it-works"
                className="inline-flex items-center min-h-[44px] text-[14px] font-medium text-[#292927] dark:text-[#DEDAD0] hover:text-[#111110] dark:hover:text-white transition-colors"
              >
                <span className="mw-link-underline">Discover how it works</span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Right (~55%): Living Editorial Film — sharp edges, zero card container, clip-mask reveal */}
          <motion.div
            style={{ y: filmY }}
            initial={
              playIntro
                ? { opacity: 0, clipPath: "inset(8% 0% 0% 0%)" }
                : false
            }
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 0.9, delay: playIntro ? 0.56 : 0, ease: EASE }}
            className="lg:col-span-7 order-2"
          >
            <EditorialFilm
              mp4Src="/hero/hero-video.mp4"
              posterSrc="/hero/hero-poster.jpg"
            />
          </motion.div>
        </div>

        {/* Minimal centered bottom cue */}
        <motion.div
          initial={playIntro ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: playIntro ? 1.0 : 0, ease: EASE }}
          className="pt-2 flex items-center justify-center shrink-0"
        >
          <a
            href="#discover-heading"
            className="group inline-flex flex-col items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.26em] text-[#292927] dark:text-[#DFDBD0] hover:text-[#111110] dark:hover:text-white transition-colors"
          >
            <span>Get Certified</span>
            <ArrowDown
              className="w-3.5 h-3.5 text-[#B49A62] transition-transform duration-200 ease-out group-hover:translate-y-0.5"
              strokeWidth={1.85}
            />
          </a>
        </motion.div>
      </div>

      {/* Subtle bottom-right magazine-cover page curl revealing a sample MERITWISE certificate */}
      <HeroCertificatePeel />

      {/* Subtle right-edge updates rail */}
      <HeroUpdatesRail />
    </section>
  );
}
