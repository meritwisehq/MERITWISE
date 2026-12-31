"use client";

import React, { useEffect, useRef } from "react";

interface MeritHeroTiltProps {
  children: React.ReactNode;
}

/**
 * Restrained pointer-responsive perspective shift on desktop only.
 * Applied directly to .mwHeroMedia alongside mix-blend-mode so no intermediate
 * stacking context blocks seamless blending with the hero background.
 */
export function MeritHeroTilt({ children }: MeritHeroTiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    const section = el.closest("section");
    if (!section) return;

    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * 2.6).toFixed(2);
      const ry = (nx * 3.0).toFixed(2);
      const tx = (nx * 8).toFixed(2);
      const ty = (ny * 6).toFixed(2);
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${tx}px, ${ty}px, 0)`;
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        el.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
      });
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="mwHeroMedia" aria-hidden="true">
      {children}
    </div>
  );
}
