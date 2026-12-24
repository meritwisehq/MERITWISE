import React from "react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export default function RootLoading() {
  return (
    <div
      className="min-h-[70svh] flex flex-col items-center justify-center gap-4 px-5"
      aria-busy="true"
      aria-label="Loading page"
    >
      <MeritwiseAccent className="h-[14px] w-auto animate-pulse" />
      <span className="text-[12.5px] uppercase tracking-[0.2em] text-[var(--mw-ink-subtle)]">
        Loading
      </span>
    </div>
  );
}
