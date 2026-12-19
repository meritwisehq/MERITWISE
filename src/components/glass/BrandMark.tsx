"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  variant?: "auto" | "dark" | "light" | "gold";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Authentic MERITWISE Brand Mark using the supplied original geometry.
 * Never redraws the silhouette or substitutes a Greek letter.
 * - Certificates: variant="gold" (original all-gold logo-gold.webp)
 * - Light surfaces: logo-dark.webp (obsidian body + gold detached dot)
 * - Dark surfaces: logo-light.webp (ivory body + gold detached dot)
 */
export function BrandMark({
  variant = "auto",
  showWordmark = true,
  size = "md",
  className,
}: BrandMarkProps) {
  const heightClass = size === "sm" ? "h-5" : size === "lg" ? "h-9" : "h-6";
  const textClass =
    size === "sm"
      ? "text-[13px] tracking-[0.2em]"
      : size === "lg"
        ? "text-[18px] tracking-[0.24em]"
        : "text-[14px] tracking-[0.22em]";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {variant === "auto" ? (
        <>
          <img
            src="/brand/logo-dark.webp"
            alt="MERITWISE mark"
            className={cn(heightClass, "w-auto object-contain block dark-hidden")}
            data-brand-light-img
          />
          <img
            src="/brand/logo-light.webp"
            alt=""
            aria-hidden="true"
            className={cn(heightClass, "w-auto object-contain hidden dark-shown")}
            data-brand-dark-img
          />
        </>
      ) : (
        <img
          src={
            variant === "gold"
              ? "/brand/logo-gold.webp"
              : variant === "light"
                ? "/brand/logo-light.webp"
                : "/brand/logo-dark.webp"
          }
          alt="MERITWISE mark"
          className={cn(heightClass, "w-auto object-contain")}
        />
      )}
      {showWordmark && (
        <span
          className={cn(
            "font-semibold uppercase leading-none",
            textClass,
            variant === "light"
              ? "text-[#F8F5EF]"
              : variant === "dark"
                ? "text-[#101011]"
                : variant === "gold"
                  ? "text-[#927139]"
                  : "text-[var(--mw-ink)]"
          )}
        >
          MERITWISE
        </span>
      )}
    </span>
  );
}
