"use client";

import React, { useEffect, useRef, useState } from "react";

const SESSION_KEY = "mw_hero_revealed_v1";

interface MeritHeroInteractiveProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Progressive-enhancement motion controller for the MERITWISE brand hero:
 * - Session-gated cinematic unveiling (~2.2s, plays once per browsing session)
 * - Smoothly interpolated pointer-responsive bronze & watermark lighting (desktop only)
 * - Subtle 3px magnetic hover pull on the Explore courses CTA (desktop only)
 * - Compositor-friendly scroll-linked recede & parallax (--mw-scroll-p)
 * - IntersectionObserver + visibilitychange offscreen animation pausing
 * - Full prefers-reduced-motion compliance
 */
export function MeritHeroInteractive({ children, className }: MeritHeroInteractiveProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealState, setRevealState] = useState<"initial" | "revealed" | "instant">("instant");
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setRevealState("instant");
      return;
    }

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (!seen) {
      setRevealState("initial");
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setRevealState("revealed");
        });
      });
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      return () => cancelAnimationFrame(raf);
    }
    setRevealState("instant");
  }, []);

  // Pause ambient loops when hero scrolls offscreen or tab is hidden
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let visibleOnScreen = true;
    const sync = () => {
      setInView(visibleOnScreen && document.visibilityState === "visible");
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              visibleOnScreen = entry ? entry.isIntersecting : true;
              sync();
            },
            { threshold: 0.01 }
          )
        : null;

    observer?.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Smooth pointer-responsive metallic lighting, watermark parallax & subtle magnetic CTA
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    const cta = el.querySelector<HTMLElement>(".mwHeroCta");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let running = false;

    const step = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      el.style.setProperty("--mw-lx", currentX.toFixed(4));
      el.style.setProperty("--mw-ly", currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const kick = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      kick();

      // Subtle magnetic pull (max 3px) when pointer approaches the Explore courses CTA
      if (cta) {
        const cr = cta.getBoundingClientRect();
        const cx = cr.left + cr.width / 2;
        const cy = cr.top + cr.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const strength = (1 - dist / 140) * 3;
          const mx = (dx / Math.max(dist, 1)) * strength;
          const my = (dy / Math.max(dist, 1)) * strength;
          cta.style.setProperty("--mw-cta-mx", `${mx.toFixed(2)}px`);
          cta.style.setProperty("--mw-cta-my", `${my.toFixed(2)}px`);
        } else {
          cta.style.setProperty("--mw-cta-mx", "0px");
          cta.style.setProperty("--mw-cta-my", "0px");
        }
      }
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      kick();
      if (cta) {
        cta.style.setProperty("--mw-cta-mx", "0px");
        cta.style.setProperty("--mw-cta-my", "0px");
      }
    };

    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Scroll-linked hero recede & watermark parallax (native scroll, zero hijacking)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const h = el.offsetHeight || window.innerHeight || 800;
        const p = Math.max(0, Math.min(1, window.scrollY / (h * 0.9)));
        el.style.setProperty("--mw-scroll-p", p.toFixed(4));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-reveal={revealState}
      data-inview={inView ? "true" : "false"}
      className={className}
      aria-labelledby="mw-hero-title"
    >
      {children}
    </section>
  );
}
