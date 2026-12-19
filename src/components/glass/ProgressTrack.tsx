import React from "react";
import { cn } from "@/lib/utils";
import { formatProgressPercent } from "@/lib/format";

interface ProgressTrackProps {
  /** Fraction between 0 and 1 */
  value: number;
  label?: string;
  showPercent?: boolean;
  size?: "xs" | "sm" | "md";
  className?: string;
}

/**
 * Thin rounded gold progress track with champagne -> sand -> antique gold gradient.
 * Floors pending display values so 99.9% never masquerades as 100.0%.
 */
export function ProgressTrack({
  value,
  label,
  showPercent = false,
  size = "sm",
  className,
}: ProgressTrackProps) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const widthPct = `${(clamped * 100).toFixed(2)}%`;
  const hClass = size === "xs" ? "h-1.5" : size === "md" ? "h-2.5" : "h-2";

  return (
    <div className={cn("w-full", className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between gap-2 mb-1.5 text-[12px]">
          {label ? <span className="text-[var(--mw-ink-muted)] truncate">{label}</span> : <span />}
          {showPercent && (
            <span className="tabular font-semibold text-[var(--mw-ink)]">
              {formatProgressPercent(clamped)}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Number((clamped * 100).toFixed(1))}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Course progress"}
        className={cn(
          "w-full rounded-full overflow-hidden bg-[var(--mw-border)]",
          hClass
        )}
      >
        <div
          className="h-full rounded-full mw-gold-fill transition-[width] duration-300 ease-out"
          style={{ width: widthPct }}
        />
      </div>
    </div>
  );
}
