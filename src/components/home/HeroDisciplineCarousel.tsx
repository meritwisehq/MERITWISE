"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";

interface EmblemPose {
  x: string;
  y: string;
  scale: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  /** CSS gradient reflection stops matching each discipline's lighting */
  reflectionStopA: string;
  reflectionStopB: string;
  reflectionStopC: string;
  filter: string;
  /** Mobile dampened offsets so typography stays effortlessly legible */
  mobileX: string;
  mobileY: string;
  mobileScale: number;
}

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
  emblem: EmblemPose;
}

const SLIDE_DURATION_MS = 6500;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const CHOREO_EASE = [0.25, 0.9, 0.3, 1] as const;

const SLIDES: DisciplineSlide[] = [
  {
    id: "technology",
    label: "Technology",
    headline: "Engineer the future.",
    description: "Software engineering, artificial intelligence and data science.",
    href: "/courses?q=Technology",
    baseGradient:
      "linear-gradient(125deg, #151A20 0%, #22303F 50%, #161B21 100%)",
    orbA: "radial-gradient(circle, rgba(84, 118, 152, 0.44) 0%, rgba(84, 118, 152, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(218, 192, 134, 0.2) 0%, rgba(218, 192, 134, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(120, 144, 170, 0.2) 0%, rgba(120, 144, 170, 0) 66%)",
    emblemGlow: "rgba(156, 186, 214, 0.2)",
    emblem: {
      x: "6%",
      y: "-14%",
      scale: 0.96,
      rotate: -7,
      rotateX: 4,
      rotateY: -10,
      reflectionStopA: "rgba(128, 158, 190, 0.22)",
      reflectionStopB: "rgba(218, 232, 246, 0.62)",
      reflectionStopC: "rgba(148, 170, 194, 0.22)",
      filter: "contrast(1.06) brightness(1.06) saturate(0.76)",
      mobileX: "10%",
      mobileY: "-10%",
      mobileScale: 0.86,
    },
  },
  {
    id: "business",
    label: "Business",
    headline: "Think beyond convention.",
    description: "Finance, strategy and entrepreneurship.",
    href: "/courses?q=Business",
    baseGradient:
      "linear-gradient(125deg, #1A1715 0%, #2C241E 50%, #181615 100%)",
    orbA: "radial-gradient(circle, rgba(154, 120, 82, 0.38) 0%, rgba(154, 120, 82, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(226, 198, 140, 0.22) 0%, rgba(226, 198, 140, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(132, 112, 92, 0.2) 0%, rgba(132, 112, 92, 0) 66%)",
    emblemGlow: "rgba(228, 200, 144, 0.22)",
    emblem: {
      x: "2%",
      y: "9%",
      scale: 1.08,
      rotate: 0,
      rotateX: 2,
      rotateY: -4,
      reflectionStopA: "rgba(176, 140, 74, 0.24)",
      reflectionStopB: "rgba(250, 236, 198, 0.72)",
      reflectionStopC: "rgba(182, 146, 78, 0.22)",
      filter: "contrast(1.07) brightness(1.06) saturate(0.92)",
      mobileX: "6%",
      mobileY: "4%",
      mobileScale: 0.96,
    },
  },
  {
    id: "electronics",
    label: "Electronics",
    headline: "Intelligence, engineered.",
    description: "Semiconductors, VLSI and embedded systems.",
    href: "/courses?q=Electronics",
    baseGradient:
      "linear-gradient(125deg, #111C1A 0%, #1B3530 50%, #121B19 100%)",
    orbA: "radial-gradient(circle, rgba(64, 134, 120, 0.42) 0%, rgba(64, 134, 120, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(218, 194, 136, 0.2) 0%, rgba(218, 194, 136, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(98, 152, 140, 0.2) 0%, rgba(98, 152, 140, 0) 66%)",
    emblemGlow: "rgba(126, 188, 172, 0.2)",
    emblem: {
      x: "-7%",
      y: "-9%",
      scale: 0.92,
      rotate: 6,
      rotateX: -3,
      rotateY: 7,
      reflectionStopA: "rgba(86, 148, 132, 0.24)",
      reflectionStopB: "rgba(218, 240, 232, 0.62)",
      reflectionStopC: "rgba(112, 152, 142, 0.2)",
      filter: "contrast(1.06) brightness(1.05) saturate(0.8)",
      mobileX: "2%",
      mobileY: "-6%",
      mobileScale: 0.84,
    },
  },
  {
    id: "communication",
    label: "Communication",
    headline: "Make every idea matter.",
    description: "Articulation, influence and professional excellence.",
    href: "/courses?q=Communication",
    baseGradient:
      "linear-gradient(125deg, #1B1519 0%, #2E2028 50%, #191618 100%)",
    orbA: "radial-gradient(circle, rgba(136, 86, 108, 0.38) 0%, rgba(136, 86, 108, 0) 68%)",
    orbB: "radial-gradient(circle, rgba(220, 194, 140, 0.2) 0%, rgba(220, 194, 140, 0) 70%)",
    orbC: "radial-gradient(circle, rgba(124, 98, 112, 0.22) 0%, rgba(124, 98, 112, 0) 66%)",
    emblemGlow: "rgba(206, 168, 184, 0.2)",
    emblem: {
      x: "20%",
      y: "-18%",
      scale: 1.24,
      rotate: -11,
      rotateX: 5,
      rotateY: -12,
      reflectionStopA: "rgba(168, 122, 138, 0.22)",
      reflectionStopB: "rgba(246, 226, 212, 0.66)",
      reflectionStopC: "rgba(196, 164, 126, 0.24)",
      filter: "contrast(1.06) brightness(1.07) saturate(0.86)",
      mobileX: "16%",
      mobileY: "-12%",
      mobileScale: 1.02,
    },
  },
];

/**
 * MERITWISE multidisciplinary hero carousel with continuous slide-specific
 * logo choreography.
 *
 * - Single persistent transparent MERITWISE emblem (never unmounted/recreated)
 * - Outer layer drives cinematic 1.45s slide-to-slide position, scale,
 *   rotation, and subtle 3D perspective transitions
 * - Inner layer drives independent inertia pointer parallax & alpha-masked
 *   discipline-tinted metallic reflections
 */
export function HeroDisciplineCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [light, setLight] = useState({ x: 0.72, y: 0.46, intensity: 0.45 });

  const targetLightRef = useRef({ x: 0.72, y: 0.46, intensity: 0.45 });
  const currentLightRef = useRef({ x: 0.72, y: 0.46, intensity: 0.45 });
  const lightRafRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const isRunning = inView && !userPaused && !prefersReducedMotion;
  const activeSlide = SLIDES[activeIndex]!;
  const pose = activeSlide.emblem;

  useEffect(() => {
    const syncBp = () => setIsCompact(window.innerWidth < 640);
    syncBp();
    window.addEventListener("resize", syncBp, { passive: true });
    return () => window.removeEventListener("resize", syncBp);
  }, []);

  const kickLightLerp = useCallback(() => {
    if (prefersReducedMotion) {
      currentLightRef.current = { ...targetLightRef.current };
      setLight({ ...targetLightRef.current });
      return;
    }
    if (lightRafRef.current !== null) return;

    const tick = () => {
      const c = currentLightRef.current;
      const t = targetLightRef.current;
      c.x += (t.x - c.x) * 0.085;
      c.y += (t.y - c.y) * 0.085;
      c.intensity += (t.intensity - c.intensity) * 0.08;

      setLight({ x: c.x, y: c.y, intensity: c.intensity });

      const settled =
        Math.abs(t.x - c.x) < 0.002 &&
        Math.abs(t.y - c.y) < 0.002 &&
        Math.abs(t.intensity - c.intensity) < 0.005;

      if (settled) {
        currentLightRef.current = { ...t };
        setLight({ ...t });
        lightRafRef.current = null;
      } else {
        lightRafRef.current = requestAnimationFrame(tick);
      }
    };

    lightRafRef.current = requestAnimationFrame(tick);
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (lightRafRef.current !== null) cancelAnimationFrame(lightRafRef.current);
    };
  }, []);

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
    targetLightRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      intensity: 0.92,
    };
    kickLightLerp();
  };

  const handlePointerLeave = () => {
    targetLightRef.current = { x: 0.72, y: 0.46, intensity: 0.45 };
    kickLightLerp();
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

  const parallaxX = prefersReducedMotion ? 0 : (light.x - 0.5) * -8;
  const parallaxY = prefersReducedMotion ? 0 : (light.y - 0.5) * -6;
  const sheenPercent = (light.x * 100).toFixed(1);
  const sheenYPercent = (light.y * 100).toFixed(1);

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
      className="relative w-full aspect-[16/9] overflow-hidden bg-[#151A20] text-[#F8F6F0] select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DFC589]"
    >
      {/* Fluidly morphing atmospheric backgrounds */}
      {SLIDES.map((slide, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-[1450ms] ease-out"
            style={{
              opacity: active ? 1 : 0,
              background: slide.baseGradient,
            }}
          >
            <motion.div
              className="absolute -left-[10%] -top-[22%] w-[82%] h-[118%] rounded-full will-change-transform"
              style={{ background: slide.orbA, filter: "blur(58px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "6%", "0%"], y: ["0%", "5%", "0%"], scale: [1, 1.06, 1] }
              }
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -right-[6%] -bottom-[20%] w-[72%] h-[106%] rounded-full will-change-transform"
              style={{ background: slide.orbB, filter: "blur(66px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "-5%", "0%"], y: ["0%", "-6%", "0%"], scale: [1.03, 0.97, 1.03] }
              }
              transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute right-[8%] -top-[16%] w-[52%] h-[88%] rounded-full will-change-transform"
              style={{ background: slide.orbC, filter: "blur(54px)" }}
              animate={
                prefersReducedMotion || !active || !inView
                  ? undefined
                  : { x: ["0%", "4%", "0%"], y: ["0%", "7%", "0%"] }
              }
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        );
      })}

      {/* Fine matte editorial texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1] mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.45) 0.5px, transparent 0.5px)",
          backgroundSize: "11px 11px",
        }}
      />

      {/* Smooth inertia pointer-responsive atmospheric light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: light.intensity,
          background: `radial-gradient(560px circle at ${sheenPercent}% ${sheenYPercent}%, rgba(238, 218, 170, 0.14), transparent 62%)`,
        }}
      />

      {/* Single persistent choreographed emblem travelling continuously between slide poses */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[68%] flex items-center justify-end pr-4 sm:pr-7 pb-6"
        style={{ perspective: "1200px" }}
      >
        {/* Outer layer: slide-specific choreography (x, y, scale, rotation, 3D tilt) */}
        <motion.div
          animate={{
            x: isCompact ? pose.mobileX : pose.x,
            y: isCompact ? pose.mobileY : pose.y,
            scale: isCompact ? pose.mobileScale : pose.scale,
            rotate: prefersReducedMotion ? 0 : pose.rotate,
            rotateX: prefersReducedMotion ? 0 : pose.rotateX,
            rotateY: prefersReducedMotion ? 0 : pose.rotateY,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : { duration: 1.45, ease: CHOREO_EASE }
          }
          className="relative h-[53%] sm:h-[58%] aspect-[1.65/1] will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Ambient glow following the travelling emblem */}
          <div
            className="absolute -inset-[22%] rounded-full transition-colors duration-[1450ms] ease-out pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${activeSlide.emblemGlow} 0%, rgba(255,255,255,0) 68%)`,
              filter: "blur(34px)",
            }}
          />

          {/* Inner layer: independent pointer-responsive parallax & dynamic metallic reflections */}
          <div
            className="relative w-full h-full will-change-transform"
            style={{
              transform: `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0)`,
            }}
          >
            {/* Soft optical glass halo behind metal silhouette */}
            <img
              src="/brand/logo-light.webp"
              alt=""
              className="absolute inset-0 w-full h-full object-contain opacity-[0.12] blur-[9px]"
            />

            {/* Persistent satin-forged champagne-gold logo body */}
            <img
              src="/brand/logo-gold.webp"
              alt=""
              className="absolute inset-0 w-full h-full object-contain opacity-[0.74] drop-shadow-[0_14px_30px_rgba(0,0,0,0.34)] transition-[filter] duration-[1200ms] ease-out"
              style={{ filter: pose.filter }}
            />

            {/* Alpha-masked discipline-tinted metallic reflection sweeping smoothly with cursor */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-500"
              style={{
                WebkitMaskImage: "url(/brand/logo-gold.webp)",
                maskImage: "url(/brand/logo-gold.webp)",
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
                background: `linear-gradient(${(112 + (light.x - 0.5) * 34).toFixed(1)}deg, ${pose.reflectionStopA} 0%, ${pose.reflectionStopB} ${Math.max(18, Math.min(82, light.x * 100)).toFixed(1)}%, ${pose.reflectionStopC} 100%)`,
                mixBlendMode: "screen",
                opacity: 0.44 + light.intensity * 0.24,
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Subtle left-side scrim ensuring effortless typography legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(14, 16, 19, 0.36) 0%, rgba(14, 16, 19, 0.14) 44%, rgba(14, 16, 19, 0) 72%)",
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

      {/* Left-aligned refined editorial typography */}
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

      {/* Preserved pill-shaped liquid-glass navigation */}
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
