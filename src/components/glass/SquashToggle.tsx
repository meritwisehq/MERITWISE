"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SquashToggleOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

interface SquashToggleProps<T extends string = string> {
  options: readonly SquashToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  ariaLabel: string;
  role?: "radiogroup" | "tablist";
  size?: "sm" | "md";
  /** Equally divide options across the full container width */
  fullWidth?: boolean;
  className?: string;
}

/**
 * Tactile WWDC25 Liquid Glass "Squash Toggle Bar".
 * - Shared-element spring droplet stretches horizontally & squashes vertically
 *   during transitions, then settles elastically like a physical glass capsule.
 * - Full keyboard navigation (ArrowLeft / ArrowRight / Home / End).
 */
export function SquashToggle<T extends string = string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  role = "radiogroup",
  size = "md",
  fullWidth = false,
  className,
}: SquashToggleProps<T>) {
  const [squashing, setSquashing] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevValue = useRef<T>(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      prevValue.current = value;
      setSquashing(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setSquashing(false), 260);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % options.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + options.length) % options.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = options.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const target = options[nextIdx];
      if (target) onChange(target.value);
    }
  };

  return (
    <div
      role={role}
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex items-center gap-0.5 p-1 rounded-full mw-squash-track overflow-x-auto max-w-full",
        fullWidth && "flex w-full",
        className
      )}
    >
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role={role === "tablist" ? "tab" : "radio"}
            aria-selected={role === "tablist" ? active : undefined}
            aria-checked={role === "radiogroup" ? active : undefined}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-colors duration-200 select-none cursor-pointer",
              fullWidth ? "flex-1 min-w-0" : "shrink-0",
              size === "sm"
                ? "px-3 min-h-[32px] text-[12.5px]"
                : "px-4 min-h-[38px] text-[13.5px]",
              active
                ? "text-[var(--mw-ink)]"
                : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                animate={{
                  scaleX: squashing ? 1.14 : 1,
                  scaleY: squashing ? 0.84 : 1,
                }}
                transition={{
                  layout: { type: "spring", stiffness: 520, damping: 28, mass: 0.72 },
                  scaleX: { type: "spring", stiffness: 640, damping: 20 },
                  scaleY: { type: "spring", stiffness: 640, damping: 20 },
                }}
                className="mw-squash-droplet absolute inset-0 rounded-full -z-10"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
            {typeof opt.count === "number" && (
              <span className="relative z-10 tabular text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
