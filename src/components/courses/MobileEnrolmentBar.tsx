"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MobileEnrolmentBarProps {
  targetId: string;
  pricePaise: number | null;
  originalPricePaise: number | null;
  status: string;
  canEnroll: boolean;
  isEnrolled: boolean;
  actionHref: string;
  actionLabel: string;
}

/**
 * Compact liquid-glass sticky mobile enrolment bar anchored above safe-area bottom.
 * Automatically appears via IntersectionObserver only when the primary enrolment
 * panel is outside the visible viewport.
 */
export function MobileEnrolmentBar({
  targetId,
  pricePaise,
  originalPricePaise,
  status,
  canEnroll,
  isEnrolled,
  actionHref,
  actionLabel,
}: MobileEnrolmentBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setVisible(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  const hasDiscount =
    originalPricePaise !== null &&
    pricePaise !== null &&
    originalPricePaise > pricePaise;

  const priceText =
    status === "coming_soon"
      ? "Coming soon"
      : pricePaise !== null && pricePaise > 0
        ? formatINR(pricePaise)
        : "Pricing TBA";

  return (
    <div
      className={cn(
        "lg:hidden fixed inset-x-0 bottom-0 z-30 no-print transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        visible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-full opacity-0 pointer-events-none"
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!visible}
    >
      <div className="mx-3 mb-2.5 px-4 py-3 rounded-[20px] mw-glass mw-glass-elevated flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-[18px] font-semibold tabular text-[var(--mw-ink)] leading-tight">
              {isEnrolled ? "Enrolled" : priceText}
            </span>
            {!isEnrolled && hasDiscount && (
              <span className="text-[12.5px] tabular text-[var(--mw-ink-subtle)] line-through">
                {formatINR(originalPricePaise!)}
              </span>
            )}
          </div>
          <p className="text-[11.5px] text-[var(--mw-ink-subtle)] truncate">
            {isEnrolled ? "Full access unlocked" : "One-time payment · all-inclusive"}
          </p>
        </div>

        {isEnrolled || canEnroll ? (
          <Link
            href={actionHref}
            className="h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0 hover:opacity-92 transition-opacity"
          >
            {isEnrolled && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{actionLabel}</span>
            {!isEnrolled && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
          </Link>
        ) : (
          <span className="h-[44px] px-4 rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-subtle)] text-[13.5px] font-medium inline-flex items-center justify-center shrink-0">
            {status === "coming_soon" ? "Coming soon" : "Unavailable"}
          </span>
        )}
      </div>
    </div>
  );
}
