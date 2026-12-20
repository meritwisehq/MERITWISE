"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface SignatureLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Original MERITWISE logo with exact supplied geometry and detached golden dot.
 * Uses logo-dark.webp on light surfaces and logo-light.webp on dark surfaces.
 * Optical wordmark spacing — zero circular containers or decorative wrappers.
 */
export function SignatureLogo({
  size = "md",
  showWordmark = true,
  className,
}: SignatureLogoProps) {
  const heightClass = size === "sm" ? "h-[18px]" : size === "lg" ? "h-[30px]" : "h-[22px]";
  const textClass =
    size === "sm"
      ? "text-[13px] tracking-[0.06em]"
      : size === "lg"
        ? "text-[19px] tracking-[0.07em]"
        : "text-[15px] tracking-[0.065em]";

  return (
    <span className={cn("group inline-flex items-center gap-2 select-none", className)}>
      <span className="relative inline-flex items-center transition-transform duration-300 ease-out group-hover:-translate-y-[0.5px]">
        <img
          src="/brand/logo-dark.webp"
          alt="MERITWISE"
          className={cn(heightClass, "w-auto object-contain block dark-hidden")}
        />
        <img
          src="/brand/logo-light.webp"
          alt=""
          aria-hidden="true"
          className={cn(heightClass, "w-auto object-contain hidden dark-shown")}
        />
      </span>
      {showWordmark && (
        <span
          className={cn(
            "font-semibold uppercase leading-none text-[var(--mw-ink)]",
            textClass
          )}
        >
          MERITWISE
        </span>
      )}
    </span>
  );
}
