"use client";

import React, { useRef, useCallback } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LiquidArrowButtonProps {
  /** Surface tone context:
   * - "auto": follows page theme (light droplet on light bg, smoked crystal droplet on dark bg)
   * - "inverted": for inverted cards like SubjectExplorer (smoked droplet in light mode, light droplet in dark mode)
   * - "dark": always smoked crystal liquid droplet (for dark surfaces)
   * - "light": always clear porcelain liquid droplet (for light surfaces)
   */
  tone?: "auto" | "inverted" | "dark" | "light";
  /** Outer diameter preset */
  size?: "sm" | "md" | "lg";
  className?: string;
  iconClassName?: string;
}

/**
 * Optical Apple-inspired Liquid Glass circular arrow button.
 *
 * Distinct from flat CSS glassmorphism:
 * 1. Real SVG radial meniscus displacement lens + subtle RGB chromatic edge dispersion
 *    via #mw-liquid-lens-orb (Chromium GPU backdrop-filter; graceful optical dome fallback elsewhere).
 * 2. Directional Fresnel meniscus bevel rim rotating dynamically toward the pointer.
 * 3. Upper specular softbox glint + opposing lower caustic bounce with pointer tracking.
 * 4. Magnetic surface-tension pull, optical icon parallax, and organic droplet squish on press.
 *
 * Renders as a decorative <span> so it can live cleanly inside a parent <Link> or <button>.
 */
export function LiquidArrowButton({
  tone = "auto",
  size = "md",
  className,
  iconClassName,
}: LiquidArrowButtonProps) {
  const orbRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = orbRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (cx - rect.left) / rect.width; // 0..1
      const ny = (cy - rect.top) / rect.height; // 0..1
      const dx = (nx - 0.5) * 2; // -1..1
      const dy = (ny - 0.5) * 2; // -1..1
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

      // Specular & caustic positions on the curved glass dome
      el.style.setProperty("--orb-mx", `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty("--orb-my", `${(ny * 100).toFixed(1)}%`);
      el.style.setProperty("--orb-cx", `${((1 - nx) * 100).toFixed(1)}%`);
      el.style.setProperty("--orb-cy", `${((1 - ny) * 100).toFixed(1)}%`);
      el.style.setProperty("--orb-angle", `${angleDeg.toFixed(1)}deg`);

      // Magnetic surface tension pull + internal icon parallax
      el.style.setProperty("--orb-tx", `${(dx * 3.4).toFixed(2)}px`);
      el.style.setProperty("--orb-ty", `${(dy * 3.4).toFixed(2)}px`);
      el.style.setProperty("--orb-ix", `${(dx * 1.9).toFixed(2)}px`);
      el.style.setProperty("--orb-iy", `${(dy * 1.9).toFixed(2)}px`);
      el.style.setProperty("--orb-glint", "1");
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = orbRef.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.setProperty("--orb-mx", "30%");
    el.style.setProperty("--orb-my", "22%");
    el.style.setProperty("--orb-cx", "72%");
    el.style.setProperty("--orb-cy", "82%");
    el.style.setProperty("--orb-angle", "138deg");
    el.style.setProperty("--orb-tx", "0px");
    el.style.setProperty("--orb-ty", "0px");
    el.style.setProperty("--orb-ix", "0px");
    el.style.setProperty("--orb-iy", "0px");
    el.style.setProperty("--orb-glint", "0");
  }, []);

  const sizeClass =
    size === "sm"
      ? "w-10 h-10"
      : size === "lg"
        ? "w-12 h-12"
        : "w-11 h-11";

  const iconSizeClass =
    size === "sm"
      ? "w-4 h-4"
      : size === "lg"
        ? "w-[19px] h-[19px]"
        : "w-[18px] h-[18px]";

  return (
    <span
      ref={orbRef}
      data-tone={tone}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
      className={cn("mw-liquid-orb shrink-0", sizeClass, className)}
    >
      {/* Curved meniscus lens refraction backdrop */}
      <span className="mw-liquid-orb-lens" />

      {/* Spherical dome body & subtle internal caustic tint */}
      <span className="mw-liquid-orb-dome" />

      {/* Pointer-tracked studio softbox specular highlight + opposing caustic */}
      <span className="mw-liquid-orb-specular" />

      {/* Directional Fresnel meniscus bevel rim */}
      <span className="mw-liquid-orb-rim" />

      {/* Sharp optical core icon (never blurred/distorted) */}
      <span className="mw-liquid-orb-icon">
        <ArrowUpRight
          className={cn(
            iconSizeClass,
            "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2px] group-hover:-translate-y-[2px]",
            iconClassName
          )}
          strokeWidth={1.75}
        />
      </span>
    </span>
  );
}
