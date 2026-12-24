"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

const VERIFICATION_POINTS = [
  {
    num: "01",
    title: "Instant standing",
    body: "Confirm whether a credential is currently issued, valid, or revoked in real time.",
  },
  {
    num: "02",
    title: "Privacy-first",
    body: "Only essential credential details are displayed — never email, phone, or scores.",
  },
  {
    num: "03",
    title: "QR-ready links",
    body: "Every issued certificate maps directly to a permanent verification address.",
  },
];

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
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-16 sm:py-24 space-y-12">
      <div className="space-y-4">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.08em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[7px] w-auto" />
          <span>Credential verification</span>
        </p>
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 5vw, 60px)" }}
        >
          Verify a certificate.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[54ch]">
          Enter the unique Credential ID printed on any issued MERITWISE certificate to confirm its
          current authenticity online.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="MW-XXXX-XXXX-XXXX"
            aria-label="Credential ID"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 h-[56px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[15px] tracking-wider uppercase text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)] focus:outline-none focus:border-[var(--mw-gold)] transition-colors"
          />
          <button
            type="submit"
            disabled={!code.trim()}
            className="group mw-btn-primary h-[56px] px-8 text-[15px] shrink-0 disabled:opacity-45 disabled:pointer-events-none"
          >
            <span>Verify</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={1.8}
            />
          </button>
        </div>
        <p className="text-[12.5px] text-[var(--mw-ink-subtle)] pl-2">
          Spaces and lowercase letters are normalized automatically.
        </p>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-10 border-t border-[var(--mw-border)]">
        {VERIFICATION_POINTS.map((item) => (
          <div key={item.num} className="space-y-1.5">
            <p className="text-[11.5px] font-medium tabular tracking-[0.08em] text-[var(--mw-gold)]">
              {item.num}
            </p>
            <h2 className="text-[15.5px] font-medium text-[var(--mw-ink)]">{item.title}</h2>
            <p className="text-[13.5px] leading-[1.6] text-[var(--mw-ink-muted)]">{item.body}</p>
          </div>
        ))}
      </div>

      <p className="text-[14px] text-[var(--mw-ink-muted)]">
        Reviewing credentials for hiring or admissions?{" "}
        <Link href="/for-employers" className="mw-link-underline text-[var(--mw-ink)] font-medium">
          Read our employer verification guide
        </Link>
      </p>
    </div>
  );
}
