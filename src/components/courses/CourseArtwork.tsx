"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface CourseArtworkProps {
  src: string | null | undefined;
  alt: string;
  categoryName?: string;
  courseCode?: string | null;
  className?: string;
  imageClassName?: string;
  objectPosition?: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * Reusable 16:9 course cover artwork component with graceful loading state,
 * reliable brand-consistent fallback on missing/broken URLs, and zero layout shift.
 */
export function CourseArtwork({
  src,
  alt,
  categoryName,
  courseCode,
  className,
  imageClassName,
  objectPosition = "center center",
  priority = false,
}: CourseArtworkProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const normalizedSrc = typeof src === "string" ? src.trim() : "";
  const isValidSrc =
    normalizedSrc.length > 0 &&
    (normalizedSrc.startsWith("/") ||
      normalizedSrc.startsWith("https://") ||
      normalizedSrc.startsWith("http://"));

  const showFallback = !isValidSrc || failedSrc === normalizedSrc;
  const isLoaded = loadedSrc === normalizedSrc;

  return (
    <div
      className={cn(
        "relative aspect-[16/9] w-full overflow-hidden bg-[var(--mw-bg-alt)]",
        className
      )}
    >
      {!showFallback ? (
        <>
          {!isLoaded && (
            <div
              className="absolute inset-0 bg-[var(--mw-bg-alt)] animate-pulse"
              aria-hidden="true"
            />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={normalizedSrc}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoadedSrc(normalizedSrc)}
            onError={() => setFailedSrc(normalizedSrc)}
            style={{ objectPosition }}
            className={cn(
              "w-full h-full object-cover transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              isLoaded ? "opacity-100" : "opacity-0",
              imageClassName
            )}
          />
        </>
      ) : (
        <div
          className="relative w-full h-full flex flex-col justify-between p-6 sm:p-7 select-none"
          role="img"
          aria-label={alt}
          style={{
            background:
              "linear-gradient(135deg, var(--mw-surface-muted) 0%, var(--mw-bg-alt) 58%, color-mix(in srgb, var(--mw-champagne) 30%, var(--mw-bg-alt)) 100%)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              {courseCode || "MERITWISE"}
            </span>
            <span
              className="w-7 h-7 rounded-full border border-[var(--mw-gold)]/35 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--mw-gold)]" />
            </span>
          </div>
          <div className="space-y-1">
            {categoryName && (
              <p className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">
                {categoryName}
              </p>
            )}
            <p className="font-editorial text-[22px] sm:text-[26px] leading-[1.12] tracking-[-0.015em] text-[var(--mw-ink)] line-clamp-2">
              {alt}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
