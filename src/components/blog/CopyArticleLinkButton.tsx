"use client";

import React, { useState } from "react";
import { Check, Link2 } from "lucide-react";

export function CopyArticleLinkButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Link copied" : "Copy article link"}
      className="inline-flex items-center gap-1.5 px-3.5 h-[36px] rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[12.5px] font-medium text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/50"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]" />
          Copied
        </>
      ) : (
        <>
          <Link2 className="w-3.5 h-3.5 text-[var(--mw-ink-muted)]" />
          Share link
        </>
      )}
    </button>
  );
}
