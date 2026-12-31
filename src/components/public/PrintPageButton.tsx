"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintPageButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-[46px] px-4 rounded-full text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] inline-flex items-center gap-2 no-print"
    >
      <Printer className="w-4 h-4" aria-hidden="true" /> Print / Save PDF
    </button>
  );
}
