"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { GlassSurface } from "@/components/glass/GlassSurface";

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
    <div className="mx-auto max-w-[780px] px-5 sm:px-8 py-16 space-y-8">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[var(--mw-gold-soft)] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-6 h-6 text-[var(--mw-deep-gold)]" />
        </div>
        <h1 className="font-editorial text-[36px] sm:text-[46px] text-[var(--mw-ink)]">
          Verify a certificate
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)] max-w-xl mx-auto">
          Enter the Credential ID printed on any MERITWISE Certificate of Completion (format{" "}
          <span className="font-mono text-[14px]">MW-XXXX-XXXX-XXXX</span>) to confirm live status.
        </p>
      </div>

      <GlassSurface className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="MW-XXXX-XXXX-XXXX"
            aria-label="Credential ID"
            className="flex-1 min-h-[50px] px-5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[15px] tracking-wider uppercase"
          />
          <button
            type="submit"
            className="min-h-[50px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 shrink-0 mw-press"
          >
            Verify <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </GlassSurface>

      <div className="text-center text-[13px] text-[var(--mw-ink-subtle)] space-y-1">
        <p>Individual verification results return minimal consented fields only — never email, phone, or exam scores.</p>
        <p>No browseable directory exists. Verification pages are excluded from search indexing (noindex).</p>
      </div>
    </div>
  );
}
