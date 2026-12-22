import React from "react";
import { cn } from "@/lib/utils";

/**
 * Exact upper golden accent vector path extracted from the official MERITWISE logo
 * (src/lib/brand/mark-geometry.json -> dotSvgPath).
 * Preserves the original inclination, curved upper-left corner, slanted right edge,
 * and aspect ratio.
 */
export const LOGO_GOLD_ACCENT_PATH =
  "M 546.75 10.75 L 544.5 10.25 L 468.25 10.25 L 457.25 12.0 L 445.5 16.0 L 434.75 22.75 L 424.75 32.75 L 416.25 45.25 L 391.25 85.5 L 494.25 85.25 L 496.5 83.0 Z";

interface GoldAccentProps {
  /** Additional sizing/spacing classes. Defaults to inline punctuation sizing aligned to text baseline. */
  className?: string;
  /** Render as inline punctuation (em-scaled) or standalone decorative dot/mark. */
  variant?: "punctuation" | "bullet" | "mark";
  /** Accessible title (hidden from screen readers by default since it is decorative). */
  ariaHidden?: boolean;
}

/**
 * Reusable MERITWISE official golden accent mark.
 * Replaces generic circular dots and gold periods across the website so every
 * accent carries the authentic MERITWISE brand silhouette.
 */
export function GoldAccent({
  className,
  variant = "punctuation",
  ariaHidden = true,
}: GoldAccentProps) {
  const baseClass =
    variant === "punctuation"
      ? "inline-block h-[0.23em] w-auto ml-[0.06em] align-baseline -translate-y-[0.02em]"
      : variant === "bullet"
        ? "inline-block h-[7px] w-auto shrink-0"
        : "inline-block h-[14px] w-auto shrink-0";

  return (
    <svg
      viewBox="388 8 164 80"
      className={cn(baseClass, className)}
      focusable="false"
      aria-hidden={ariaHidden}
    >
      <path d={LOGO_GOLD_ACCENT_PATH} fill="currentColor" />
    </svg>
  );
}
