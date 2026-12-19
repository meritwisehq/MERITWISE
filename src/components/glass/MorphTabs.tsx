"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface MorphTabItem {
  id: string;
  label: string;
  count?: number;
}

interface MorphTabsProps {
  items: readonly MorphTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  ariaLabel?: string;
  className?: string;
}

/**
 * WWDC25-inspired fluid morphing tab selector.
 * Active indicator stretches and settles smoothly via Motion shared layoutId.
 */
export function MorphTabs({
  items,
  activeId,
  onChange,
  layoutId = "mw-morph-tab-pill",
  ariaLabel = "Section tabs",
  className,
}: MorphTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex flex-wrap items-center gap-1 p-1 rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface-muted)]/75 max-w-full overflow-x-auto",
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative px-4 py-2 min-h-[38px] text-[13px] font-medium rounded-full transition-colors whitespace-nowrap mw-press",
              active ? "text-[var(--mw-ink)]" : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 460, damping: 36, mass: 0.7 }}
                className="absolute inset-0 rounded-full bg-[var(--mw-surface)] border border-[var(--mw-border)] shadow-[0_2px_8px_rgba(16,16,17,0.08)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{item.label}</span>
              {typeof item.count === "number" && (
                <span className="tabular text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)]">
                  {item.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
