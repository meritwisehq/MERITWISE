"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function VerifyIndexPage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    router.push(`/verify/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="mx-auto max-w-[760px] px-5 sm:px-8 py-16 sm:py-24 space-y-10">
      <div className="space-y-4">
        <p className="text-[13.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Credential verification
        </p>
        <h1
          className="font-medium tracking-[-0.04em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 4.8vw, 58px)" }}
        >
          Verify a certificate.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[54ch]">
          Enter the unique Credential ID shown on any issued MERITWISE certificate to confirm its
          current authenticity online.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="MW-XXXX-XXXX-XXXX"
          aria-label="Credential ID"
          className="flex-1 h-[54px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[15px] tracking-wider uppercase text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
        />
        <button
          type="submit"
          className="group h-[54px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[15px] inline-flex items-center justify-center gap-2 shrink-0 hover:opacity-92 transition-all active:scale-[0.985]"
        >
          <span>Verify</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
            strokeWidth={1.8}
          />
        </button>
      </form>

      <p className="pt-6 border-t border-[var(--mw-border)] text-[14px] text-[var(--mw-ink-subtle)]">
        Verification displays only essential credential standing while keeping private contact and
        assessment score information confidential.
      </p>
    </div>
  );
}
