"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <div className="min-h-[70svh] flex flex-col items-center justify-center text-center px-5 py-20 space-y-6">
      <MeritwiseAccent className="h-[14px] w-auto" />
      <div className="space-y-2.5 max-w-[460px]">
        <h1 className="text-[30px] sm:text-[36px] font-medium tracking-[-0.035em] text-[var(--mw-ink)]">
          Something went wrong.
        </h1>
        <p className="text-[15.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
          We could not load this page right now. Try refreshing or return home.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button type="button" onClick={reset} className="mw-btn-primary h-[48px] px-7 text-[14.5px]">
          Try again
        </button>
        <Link href="/" className="mw-btn-secondary h-[48px] px-7 text-[14.5px]">
          Go home
        </Link>
      </div>
    </div>
  );
}
