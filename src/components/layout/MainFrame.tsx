"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Allows full-bleed hero canvases (/ and /concepts/*) to flow underneath the
 * fixed floating Liquid Glass header, while automatically clearing the header
 * height on all inner public and student routes.
 */
export function MainFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFullBleedHero =
    pathname === "/" ||
    pathname.startsWith("/concepts/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/learn/");

  return (
    <main
      id="main-content"
      className={cn(
        "min-h-[calc(100svh-160px)]",
        !isFullBleedHero && "pt-[80px] sm:pt-[92px]"
      )}
    >
      {children}
    </main>
  );
}
