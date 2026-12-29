import React from "react";
import Link from "next/link";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

/**
 * Calm, unified empty state shared across student workspace routes.
 * Uses the exact MERITWISE golden logo signature mark as its focal accent.
 */
export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  secondaryLabel,
  secondaryHref,
}: EmptyStateProps) {
  return (
    <div className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] px-6 py-14 sm:py-16 text-center flex flex-col items-center space-y-4">
      <MeritwiseAccent className="h-[11px] w-auto" />
      <div className="space-y-1.5 max-w-[460px]">
        <h2 className="text-[20px] sm:text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          {title}
        </h2>
        <p className="text-[14.5px] leading-[1.62] text-[var(--mw-ink-muted)]">{description}</p>
      </div>
      {(actionLabel && actionHref) || (secondaryLabel && secondaryHref) ? (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {actionLabel && actionHref && (
            <Link href={actionHref} className="mw-btn-primary h-[46px] px-6 text-[14px]">
              {actionLabel}
            </Link>
          )}
          {secondaryLabel && secondaryHref && (
            <Link href={secondaryHref} className="mw-btn-secondary h-[46px] px-6 text-[14px]">
              {secondaryLabel}
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}
