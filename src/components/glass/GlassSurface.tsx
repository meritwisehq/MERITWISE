"use client";

import React, { useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "regular" | "elevated" | "thin" | "clear" | "opaque";
  radius?: "panel" | "control" | "pill" | "none";
  interactive?: boolean;
  /** Subtle pointer-tracked specular highlight via requestAnimationFrame (zero React rerenders per frame) */
  specular?: boolean;
  /** Enable localized optical edge refraction layer on capable desktop devices */
  refract?: boolean;
}

export function GlassSurface({
  variant = "regular",
  radius = "panel",
  interactive = false,
  specular = true,
  refract = false,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}: GlassSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (!specular || variant === "opaque" || !ref.current) return;
      const el = ref.current;
      const clientX = e.clientX;
      const clientY = e.clientY;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const x = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const y = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
        el.style.setProperty("--mw-mx", `${x.toFixed(1)}%`);
        el.style.setProperty("--mw-my", `${y.toFixed(1)}%`);
        el.style.setProperty("--mw-spot-opacity", "0.62");
      });
    },
    [specular, variant, onPointerMove]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      if (!ref.current) return;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ref.current.style.setProperty("--mw-spot-opacity", "0.34");
    },
    [onPointerLeave]
  );

  const radiusClass =
    radius === "pill"
      ? "rounded-full"
      : radius === "control"
        ? "rounded-[14px]"
        : radius === "panel"
          ? "rounded-[26px]"
          : "";

  const variantClass =
    variant === "opaque"
      ? "mw-surface"
      : variant === "elevated"
        ? "mw-glass mw-glass-elevated"
        : variant === "thin"
          ? "mw-glass mw-glass-thin"
          : variant === "clear"
            ? "mw-glass mw-glass-clear"
            : "mw-glass";

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        variantClass,
        radiusClass,
        interactive && "cursor-pointer hover:-translate-y-0.5 active:scale-[0.985]",
        className
      )}
      {...rest}
    >
      {refract && variant !== "opaque" && (
        <span className="mw-glass-lens-bg" aria-hidden="true">
          <span className="block w-full h-full bg-gradient-to-br from-white/40 via-[#E8D5A3]/15 to-transparent" />
        </span>
      )}
      {children}
    </div>
  );
}
