import React, { useId } from "react";
import { cn } from "@/lib/utils";

interface MeritwiseAccentProps {
  className?: string;
  /** Optional variant: satin antique gold (default), flat solid gold, or muted currentColor */
  variant?: "metallic" | "solid" | "muted";
  /** Decorative by default since it reinforces the MERITWISE brand signature */
  title?: string;
  /** Optional subtle depth edge when used at hero wordmark scale */
  sculpted?: boolean;
}

/**
 * Exact golden signature element extracted from the MERITWISE logo geometry
 * (`dotSvgPath` in src/lib/brand/mark-geometry.json).
 *
 * Rendered in calm satin antique gold (#E2C783 -> #BD9953 -> #9A7835) with
 * zero harsh white glare stripes or noisy bevels — matching the restraint of
 * the original MERITWISE brand mark.
 */
const SIGNATURE_PATH =
  "M 546.75 10.75 L 544.5 10.25 L 468.25 10.25 L 457.25 12.0 L 445.5 16.0 L 434.75 22.75 L 424.75 32.75 L 416.25 45.25 L 391.25 85.5 L 494.25 85.25 L 496.5 83.0 Z";

export function MeritwiseAccent({
  className,
  variant = "metallic",
  title,
  sculpted = false,
}: MeritwiseAccentProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `mw-satin-gold-${uid}`;
  const sideGrad = `mw-satin-side-${uid}`;

  if (variant !== "metallic") {
    return (
      <svg
        viewBox="390 9 158 78"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role={title ? "img" : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
        className={cn("inline-block shrink-0", className)}
      >
        <path d={SIGNATURE_PATH} fill={variant === "solid" ? "#BD9953" : "currentColor"} />
      </svg>
    );
  }

  return (
    <svg
      viewBox={sculpted ? "389 9 160 84" : "390 9 158 78"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("inline-block shrink-0", className)}
    >
      <defs>
        <linearGradient id={gradId} x1="391" y1="85" x2="546" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9A7835" />
          <stop offset="48%" stopColor="#BD9953" />
          <stop offset="100%" stopColor="#E3C987" />
        </linearGradient>
        {sculpted && (
          <linearGradient id={sideGrad} x1="391" y1="86" x2="547" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D5220" />
            <stop offset="100%" stopColor="#8C6B2D" />
          </linearGradient>
        )}
      </defs>

      {sculpted && (
        <path
          d={SIGNATURE_PATH}
          transform="translate(0, 4.5)"
          fill={`url(#${sideGrad})`}
          opacity="0.92"
        />
      )}
      <path d={SIGNATURE_PATH} fill={`url(#${gradId})`} />
    </svg>
  );
}
