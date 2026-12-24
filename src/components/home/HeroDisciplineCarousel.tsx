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
  /** Primary deep gradient canvas */
  baseGradient: string;
  /** Morphing ambient liquid color blobs */
  orbA: string;
  orbB: string;
  /** Subtle champagne-gold tint matching each palette */
  goldTint: string;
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
      "linear-gradient(128deg, #101720 0%, #1B2836 52%, #13161B 100%)",
    orbA: "radial-gradient(circle, rgba(96, 128, 158, 0.42) 0%, rgba(96, 128, 158, 0) 70%)",
    orbB: "radial-gradient(circle, rgba(204, 174, 112, 0.22) 0%, rgba(204, 174, 112, 0) 70%)",
    goldTint: "#DFC589",
  },
  {
    id: "business",
    label: "Business",
    headline: "Think beyond convention.",
    description: "Finance, strategy and entrepreneurship.",
    href: "/courses?q=Business",
    baseGradient:
      "linear-gradient(128deg, #1A1410 0%, #312319 52%, #141210 100%)",
    orbA: "radial-gradient(circle, rgba(168, 126, 86, 0.38) 0%, rgba(168, 126, 86, 0) 70%)",
    orbB: "radial-gradient(circle, rgba(214, 181, 114, 0.24) 0%, rgba(214, 181, 114, 0) 70%)",
    goldTint: "#E6CB8E",
  },
  {
    id: "electronics",
    label: "Electronics",
    headline: "Intelligence, engineered.",
    description: "Semiconductors, VLSI and embedded systems.",
    href: "/courses?q=Electronics",
    baseGradient:
      "linear-gradient(128deg, #0D1916 0%, #1A332D 52%, #101514 100%)",
    orbA: "radial-gradient(circle, rgba(64, 128, 114, 0.4) 0%, rgba(64, 128, 114, 0) 70%)",
    orbB: "radial-gradient(circle, rgba(201, 173, 112, 0.22) 0%, rgba(201, 173, 112, 0) 70%)",
    goldTint: "#DEC486",
  },
  {
    id: "communication",
    label: "Communication",
    headline: "Make every idea matter.",
    description: "Articulation, influence and professional excellence.",
    href: "/courses?q=Communication",
    baseGradient:
      "linear-gradient(128deg, #1C1014 0%, #351C24 52%, #151314 100%)",
    orbA: "radial-gradient(circle, rgba(146, 84, 102, 0.38) 0%, rgba(146, 84, 102, 0) 70%)",
    orbB: "radial-gradient(circle, rgba(208, 178, 118, 0.22) 0%, rgba(208, 178, 118, 0) 70%)",
    goldTint: "#E2C88C",
  },
];

/**
 * Brand-centric animated hero carousel replacing only the hero video frame.
 *
 * - Exact 16:9 sharp-edged editorial footprint matching `EditorialFilm`
 * - Persistent oversized sculptural MERITWISE emblem (`/brand/logo-gold.webp` & `/brand/logo-light.webp`)
 * - Fluidly morphing atmospheric palettes across 4 disciplines
 * - Pointer-responsive lighting & restrained dimensional parallax
 * - Auto-advance (6.5s) with ivory active tab, champagne-gold progress bar,
 *   touch swipe, keyboard arrows, viewport pause, and reduced-motion support
 */
export function HeroDisciplineCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pointer, setPointer] = useState({ x: 0.68, y: 0.48, inside: false });
  const touchStartXRef = useRef<number | null>(null);

  const isRunning = inView && !userPaused && !prefersReducedMotion;
  const activeSlide = SLIDES[activeIndex]!;

  // Pause outside viewport
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.15 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Auto-advance every 6.5s while visible and unpaused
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
    const x = (e.clientX - rect.left) / Math.max(1, rect.width);
    const y = (e.clientY - rect.top) / Math.max(1, rect.height);
    setPointer({ x, y, inside: true });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0.68, y: 0.48, inside: false });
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

  // Subtle restrained dimensional parallax (zero rotation/distortion)
  const parallaxX = prefersReducedMotion ? 0 : (pointer.x - 0.5) * -14;
  const parallaxY = prefersReducedMotion ? 0 : (pointer.y - 0.5) * -10;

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
      className="relative w-full aspect-[16/9] overflow-hidden bg-[#12161B] text-[#F8F6F0] select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#CBB076]"
    >
      {/* Fluidly morphing atmospheric base gradients (all mounted for seamless crossfade) */}
      {SLIDES.map((slide, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-[1200ms] ease-out"
            style={{
              opacity: active ? 1 : 0,
              background: slide.baseGradient,
            }}
          >
            {/* Slow breathing liquid atmospheric orb A */}
            <motion.div
              className="absolute -left-[12%] -top-[18%] w-[78%] h-[110%] rounded-full will-change-transform"
              style={{ background: slide.orbA, filter: "blur(52px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "8%", "0%"], y: ["0%", "6%", "0%"], scale: [1, 1.08, 1] }
              }
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Slow breathing liquid atmospheric orb B (champagne-gold undertone) */}
            <motion.div
              className="absolute -right-[8%] -bottom-[24%] w-[68%] h-[96%] rounded-full will-change-transform"
              style={{ background: slide.orbB, filter: "blur(60px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "-6%", "0%"], y: ["0%", "-7%", "0%"], scale: [1.04, 0.96, 1.04] }
              }
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        );
      })}

      {/* Ultra-fine matte film grain lending physical editorial texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.4) 0.55px, transparent 0.55px)",
          backgroundSize: "10px 10px",
        }}
      />

      {/* Pointer-responsive optical lighting sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pointer.inside ? 0.9 : 0.45,
          background: `radial-gradient(520px circle at ${(pointer.x * 100).toFixed(1)}% ${(pointer.y * 100).toFixed(1)}%, rgba(235, 214, 165, 0.16), transparent 64%)`,
        }}
      />

      {/* Persistent oversized sculptural MERITWISE emblem (85–110% height, cropped right & bottom) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[72%] flex items-end justify-end overflow-hidden"
      >
        <div
          className="relative h-[98%] sm:h-[104%] aspect-[1.65/1] translate-x-[22%] translate-y-[14%] transition-transform duration-500 ease-out will-change-transform"
          style={{
            transform: `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0) translateX(22%) translateY(14%)`,
          }}
        >
          {/* Diffused frosted-glass optical refraction backing */}
          <img
            src="/brand/logo-light.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-contain opacity-[0.14] blur-[14px] scale-[1.03]"
          />

          {/* Subtle satin-metallic structural body */}
          <img
            src="/brand/logo-light.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-contain opacity-[0.16] mix-blend-screen"
          />

          {/* Authentic gold sculptural layer preserving exact geometry & detached gold dot */}
          <img
            src="/brand/logo-gold.webp"
            alt=""
            className="absolute inset-0 w-full h-full object-contain opacity-[0.38] drop-shadow-[0_18px_42px_rgba(0,0,0,0.42)]"
            style={{
              filter: `brightness(${pointer.inside ? 1.12 : 1.04}) saturate(0.92)`,
            }}
          />

          {/* Soft directional specular highlight sweeping softly with pointer */}
          <div
            className="absolute inset-0 mix-blend-soft-light transition-opacity duration-500"
            style={{
              opacity: pointer.inside ? 0.55 : 0.28,
              background: `linear-gradient(125deg, transparent 22%, ${activeSlide.goldTint} 50%, transparent 78%)`,
            }}
          />
        </div>
      </div>

      {/* Left-edge protective gradient scrim ensuring crisp editorial typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(10, 10, 10, 0.52) 0%, rgba(10, 10, 10, 0.22) 46%, rgba(10, 10, 10, 0) 76%), linear-gradient(180deg, rgba(10, 10, 10, 0.14) 0%, rgba(10, 10, 10, 0) 32%, rgba(10, 10, 10, 0.36) 100%)",
        }}
      />

      {/* Minimal pause / play control positioned top-right (well clear of the bottom-right page curl) */}
      {!prefersReducedMotion && (
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Play discipline carousel" : "Pause discipline carousel"}
          aria-pressed={userPaused}
          className="absolute top-3.5 right-3.5 z-30 w-8 h-8 flex items-center justify-center rounded-full bg-black/35 hover:bg-black/55 text-[#F8F6F0] backdrop-blur-md border border-white/15 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DFC589]"
        >
          {userPaused ? (
            <Play className="w-3.5 h-3.5 ml-[1px]" strokeWidth={1.85} />
          ) : (
            <Pause className="w-3.5 h-3.5" strokeWidth={1.85} />
          )}
        </button>
      )}

      {/* Left-aligned editorial slide typography */}
      <Link
        href={activeSlide.href}
        className="group relative z-20 flex flex-col justify-center h-[calc(100%-52px)] sm:h-[calc(100%-56px)] px-6 sm:px-9 md:px-11 max-w-[66%] sm:max-w-[58%] focus-visible:outline-none"
        aria-label={`${activeSlide.label}: ${activeSlide.headline}`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: EASE_OUT }}
            className="space-y-2.5 sm:space-y-3.5"
          >
            <h2
              className="font-wordmark font-medium tracking-[-0.025em] leading-[1.03] text-[#FCFBF8] drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]"
              style={{ fontSize: "clamp(1.55rem, 3.1vw, 2.85rem)" }}
            >
              {activeSlide.headline}
            </h2>
            <p className="text-[12px] sm:text-[13.5px] md:text-[14.5px] leading-[1.52] text-[#E6E2D8]/90 max-w-[34ch]">
              {activeSlide.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </Link>

      {/* Bottom evenly distributed 4-tab navigation strip */}
      <div
        role="tablist"
        aria-label="Choose a learning discipline"
        className="relative z-30 grid grid-cols-4 h-[44px] sm:h-[48px] mx-3 sm:mx-4 mb-2 sm:mb-2.5 rounded-[2px] overflow-hidden bg-black/28 backdrop-blur-md border border-white/12"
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
              className={`relative flex items-center justify-center text-[10.5px] sm:text-[12px] font-medium tracking-[0.02em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#DFC589] ${
                active
                  ? "bg-[#F8F6F0] text-[#111110]"
                  : "text-[#F8F6F0]/75 hover:text-[#F8F6F0] hover:bg-white/[0.06]"
              }`}
            >
              <span className="truncate px-2">{slide.label}</span>

              {/* Subtle champagne-gold progress indicator along active tab bottom */}
              {active && (
                <motion.span
                  key={`${slide.id}-${userPaused ? "paused" : "run"}`}
                  aria-hidden="true"
                  initial={{ scaleX: isRunning ? 0 : 1 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: isRunning ? SLIDE_DURATION_MS / 1000 : 0.2,
                    ease: "linear",
                  }}
                  style={{ transformOrigin: "left center" }}
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C5A259]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
