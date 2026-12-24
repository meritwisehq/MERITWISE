"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";

interface DisciplineSlide {
  id: string;
  label: string;
  headline: string;
  description: string;
  href: string;
  baseGradient: string;
  orbA: string;
  orbB: string;
  orbC: string;
  emblemGlow: string;
}

const SLIDE_DURATION_MS = 6500;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const SLIDES: DisciplineSlide[] = [
  {
    id: "technology",
    label: "Technology",
    headline: "Engineer the future.",
    description: "Software engineering, artificial intelligence and data science.",
    href: "/courses?q=Technology",
    baseGradient:
      "linear-gradient(125deg, #1E242B 0%, #2B3B4B 48%, #202831 100%)",
    orbA: "radial-gradient(circle, rgba(96, 134, 168, 0.52) 0%, rgba(96, 134, 168, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(220, 192, 128, 0.28) 0%, rgba(220, 192, 128, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(132, 158, 184, 0.26) 0%, rgba(132, 158, 184, 0) 66%)",
    emblemGlow: "rgba(182, 204, 224, 0.2)",
  },
  {
    id: "business",
    label: "Business",
    headline: "Think beyond convention.",
    description: "Finance, strategy and entrepreneurship.",
    href: "/courses?q=Business",
    baseGradient:
      "linear-gradient(125deg, #271E17 0%, #463223 48%, #2A211A 100%)",
    orbA: "radial-gradient(circle, rgba(182, 134, 86, 0.5) 0%, rgba(182, 134, 86, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(230, 199, 134, 0.3) 0%, rgba(230, 199, 134, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(148, 108, 72, 0.28) 0%, rgba(148, 108, 72, 0) 66%)",
    emblemGlow: "rgba(232, 202, 144, 0.22)",
  },
  {
    id: "electronics",
    label: "Electronics",
    headline: "Intelligence, engineered.",
    description: "Semiconductors, VLSI and embedded systems.",
    href: "/courses?q=Electronics",
    baseGradient:
      "linear-gradient(125deg, #162925 0%, #234941 48%, #182C28 100%)",
    orbA: "radial-gradient(circle, rgba(72, 152, 134, 0.48) 0%, rgba(72, 152, 134, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(220, 194, 130, 0.28) 0%, rgba(220, 194, 130, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(110, 172, 156, 0.24) 0%, rgba(110, 172, 156, 0) 66%)",
    emblemGlow: "rgba(182, 218, 204, 0.2)",
  },
  {
    id: "communication",
    label: "Communication",
    headline: "Make every idea matter.",
    description: "Articulation, influence and professional excellence.",
    href: "/courses?q=Communication",
    baseGradient:
      "linear-gradient(125deg, #2B1E25 0%, #4A303E 48%, #2E2429 100%)",
    orbA: "radial-gradient(circle, rgba(164, 102, 124, 0.46) 0%, rgba(164, 102, 124, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(224, 196, 136, 0.28) 0%, rgba(224, 196, 136, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(138, 104, 118, 0.28) 0%, rgba(138, 104, 118, 0) 66%)",
    emblemGlow: "rgba(222, 192, 198, 0.2)",
  },
];

/**
 * Refined MERITWISE multidisciplinary hero carousel.
 *
 * - Exact 16:9 sharp-edged container matching `EditorialFilm`
 * - Recognisable transparent MERITWISE emblem (75–85% visible, vertically centered right)
 * - Zero rectangular logo bounding box or muddy dark gradients
 * - Luminous multilayered fluid atmosphere with champagne-gold light
 * - Integrated liquid-glass floating tab rail with animated ivory active capsule
 */
export function HeroDisciplineCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pointer, setPointer] = useState({ x: 0.72, y: 0.48, inside: false });
  const touchStartXRef = useRef<number | null>(null);

  const isRunning = inView && !userPaused && !prefersReducedMotion;
  const activeSlide = SLIDES[activeIndex]!;

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.15 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isRunning]);

  const goTo = useCallback((idx: number) => {
    setActiveIndex(((idx % SLIDES.length) + SLIDES.length) % SLIDES.length);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPointer({
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      inside: true,
    });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0.72, y: 0.48, inside: false });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX;
    touchStartXRef.current = null;
    if (startX === null || endX === undefined) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 42) {
      goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  // Restrained dimensional parallax (zero rotation/distortion)
  const parallaxX = prefersReducedMotion ? 0 : (pointer.x - 0.5) * -12;
  const parallaxY = prefersReducedMotion ? 0 : (pointer.y - 0.5) * -8;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="MERITWISE learning disciplines"
      tabIndex={0}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      className="relative w-full aspect-[16/9] overflow-hidden bg-[#1E242B] text-[#F8F6F0] select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DFC589]"
    >
      {/* Luminous multilayered fluid gradient atmospheres (all mounted for seamless crossfade) */}
      {SLIDES.map((slide, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-[1300ms] ease-out"
            style={{
              opacity: active ? 1 : 0,
              background: slide.baseGradient,
            }}
          >
            {/* Primary atmospheric pool */}
            <motion.div
              className="absolute -left-[10%] -top-[22%] w-[82%] h-[118%] rounded-full will-change-transform"
              style={{ background: slide.orbA, filter: "blur(56px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "7%", "0%"], y: ["0%", "5%", "0%"], scale: [1, 1.07, 1] }
              }
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Secondary champagne-gold atmospheric bloom */}
            <motion.div
              className="absolute -right-[6%] -bottom-[20%] w-[72%] h-[106%] rounded-full will-change-transform"
              style={{ background: slide.orbB, filter: "blur(64px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "-6%", "0%"], y: ["0%", "-6%", "0%"], scale: [1.03, 0.96, 1.03] }
              }
              transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Soft upper-right luminous wash framing the emblem */}
            <motion.div
              className="absolute right-[6%] -top-[16%] w-[52%] h-[88%] rounded-full will-change-transform"
              style={{ background: slide.orbC, filter: "blur(52px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "4%", "0%"], y: ["0%", "8%", "0%"] }
              }
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        );
      })}

      {/* Ultra-fine matte film texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1] mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.45) 0.5px, transparent 0.5px)",
          backgroundSize: "11px 11px",
        }}
      />

      {/* Pointer-responsive optical ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pointer.inside ? 0.95 : 0.42,
          background: `radial-gradient(540px circle at ${(pointer.x * 100).toFixed(1)}% ${(pointer.y * 100).toFixed(1)}%, rgba(242, 222, 174, 0.18), transparent 62%)`,
        }}
      />

      {/* Soft optical halo behind the emblem so it floats seamlessly within the atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[4%] top-1/2 -translate-y-1/2 w-[52%] h-[78%] rounded-full transition-colors duration-[1300ms] ease-out"
        style={{
          background: `radial-gradient(circle, ${activeSlide.emblemGlow} 0%, rgba(255,255,255,0) 68%)`,
          filter: "blur(36px)",
        }}
      />

      {/* Persistent transparent MERITWISE emblem (75–85% visible, vertically centered right, zero bounding box) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[62%] flex items-center justify-end overflow-hidden pb-6"
      >
        <div
          className="relative h-[62%] sm:h-[68%] aspect-[1.65/1] transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0) translateX(12%)`,
          }}
        >
          {/* Diffused frosted-glass optical backing (transparent asset only) */}
          <img
            src="/brand/logo-light.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-contain opacity-[0.16] blur-[10px] scale-[1.02]"
          />

          {/* Subtle satin-metallic light structure */}
          <img
            src="/brand/logo-light.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-contain opacity-[0.22]"
          />

          {/* Authentic transparent gold emblem preserving exact geometry & detached golden dot */}
          <img
            src="/brand/logo-gold.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-contain opacity-[0.62] drop-shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition-[filter] duration-500"
            style={{
              filter: `brightness(${pointer.inside ? 1.1 : 1.02}) contrast(1.02) saturate(0.95)`,
            }}
          />
        </div>
      </div>

      {/* Gentle left-side scrim protecting foreground editorial typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(16, 18, 22, 0.36) 0%, rgba(16, 18, 22, 0.14) 44%, rgba(16, 18, 22, 0) 74%)",
        }}
      />

      {/* Minimal pause / play control positioned top-right */}
      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Play discipline carousel" : "Pause discipline carousel"}
          aria-pressed={userPaused}
          className="absolute top-3.5 right-3.5 z-30 w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.1] hover:bg-white/[0.18] text-[#F8F6F0] backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DFC589]"
        >
          {userPaused ? (
            <Play className="w-3.5 h-3.5 ml-[1px]" strokeWidth={1.85} />
          ) : (
            <Pause className="w-3.5 h-3.5" strokeWidth={1.85} />
          )}
        </button>
      )}

      {/* Left-aligned refined editorial typography (complements hero headline without competing) */}
      <Link
        href={activeSlide.href}
        className="relative z-20 flex flex-col justify-center h-[calc(100%-56px)] sm:h-[calc(100%-62px)] px-7 sm:px-10 md:px-12 max-w-[60%] sm:max-w-[54%] focus-visible:outline-none"
        aria-label={`${activeSlide.label}: ${activeSlide.headline}`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: EASE_OUT }}
            className="space-y-3"
          >
            <h2
              className="font-wordmark font-medium tracking-[-0.02em] leading-[1.08] text-[#FCFBF8]"
              style={{ fontSize: "clamp(1.38rem, 2.5vw, 2.28rem)" }}
            >
              {activeSlide.headline}
            </h2>
            <p className="text-[12px] sm:text-[13.2px] md:text-[14px] leading-[1.58] tracking-[0.005em] text-[#F1EDE4]/88 max-w-[32ch]">
              {activeSlide.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </Link>

      {/* Integrated floating liquid-glass tab navigation with sliding ivory capsule */}
      <div className="relative z-30 flex items-center justify-center px-4 sm:px-6 pb-3 sm:pb-3.5">
        <div
          role="tablist"
          aria-label="Choose a learning discipline"
          className="grid grid-cols-4 w-full max-w-[540px] p-1 rounded-full bg-white/[0.09] backdrop-blur-xl shadow-[0_8px_28px_-12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)]"
        >
          {SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => goTo(idx)}
                className={`relative h-[30px] sm:h-[34px] flex items-center justify-center rounded-full text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.015em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DFC589] ${
                  active
                    ? "text-[#111110]"
                    : "text-[#F8F6F0]/78 hover:text-[#F8F6F0]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mw-carousel-active-capsule"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.12 }
                        : { type: "spring", stiffness: 360, damping: 32 }
                    }
                    className="absolute inset-0 rounded-full bg-[#F8F6F0]/[0.95] shadow-[0_2px_10px_-2px_rgba(0,0,0,0.22)] overflow-hidden"
                  >
                    {/* Thin champagne-gold progress hairline inside active capsule */}
                    <motion.span
                      key={`${slide.id}-${userPaused ? "paused" : "run"}`}
                      initial={{ scaleX: isRunning ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: isRunning ? SLIDE_DURATION_MS / 1000 : 0.2,
                        ease: "linear",
                      }}
                      style={{ transformOrigin: "left center" }}
                      className="absolute bottom-0 left-3 right-3 h-[1.5px] bg-[#C5A259] rounded-full"
                    />
                  </motion.span>
                )}
                <span className="relative z-10 truncate px-2">{slide.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
