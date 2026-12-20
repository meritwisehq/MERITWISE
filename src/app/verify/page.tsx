"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";

const VERIFY_HELP_ITEMS = [
  {
    q: "Where can I find the credential ID?",
    a: "Look for Credential ID on the issued MERITWISE Certificate of Completion or ask the holder for their verification link. When scanning a QR code, verify that the web address starts with https://meritwise.in/verify/.",
  },
  {
    q: "What information is displayed?",
    a: "Public verification displays only approved credential fields: verification status, credential ID, course title, issue date, issuer name, and approved recipient details. Email addresses, phone numbers, marks, payment history, and private PDFs are never exposed.",
  },
  {
    q: "What should I do if verification fails?",
    a: "Double-check the credential ID for extra spaces or typing errors and try again. If a certificate still cannot be verified or appears altered, report the discrepancy through our Help Centre.",
  },
];

export default function VerifyIndexPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim();
    if (!clean) {
      setError("Enter the credential ID printed on the issued certificate.");
      return;
    }
    setError(null);
    setSubmitting(true);
    router.push(`/verify/${encodeURIComponent(clean.toUpperCase())}`);
  };

  return (
    <div className="mx-auto max-w-[680px] px-5 sm:px-8 py-16 sm:py-24">
      <div className="text-center space-y-5">
        <div
          className="mx-auto w-14 h-14 rounded-full border border-[var(--mw-gold)]/40 bg-[var(--mw-gold-soft)] flex items-center justify-center"
          aria-hidden="true"
        >
          <ShieldCheck className="w-6 h-6 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]" strokeWidth={1.65} />
        </div>

        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.04] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(40px, 5vw, 62px)" }}
        >
          Verify a certificate.
        </h1>

        <p className="text-[16.5px] sm:text-[17.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[520px] mx-auto">
          Enter a MERITWISE credential ID to confirm the current status of an issued certificate.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 space-y-3" noValidate>
        <label
          htmlFor="credential-id-input"
          className="block text-[13.5px] font-medium text-[var(--mw-ink)]"
        >
          Credential ID
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="credential-id-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter credential ID"
            className="w-full sm:flex-1 h-[54px] min-h-[54px] px-5 rounded-[16px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[15px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto h-[54px] min-h-[54px] px-7 rounded-[16px] bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[15px] inline-flex items-center justify-center gap-2 shrink-0 hover:opacity-92 transition-opacity disabled:opacity-60"
          >
            <span>{submitting ? "Checking…" : "Verify certificate"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-[13px] text-[var(--mw-ink-subtle)]">No account required.</p>
          {error && (
            <p role="alert" className="text-[13.5px] text-[var(--mw-danger)]">
              {error}
            </p>
          )}
        </div>
      </form>

      <div className="mt-14 pt-8 border-t border-[var(--mw-border)] divide-y divide-[var(--mw-border)]">
        {VERIFY_HELP_ITEMS.map((item) => (
          <details key={item.q} className="group py-4">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[15px] font-medium text-[var(--mw-ink)] min-h-[36px]">
              <span>{item.q}</span>
              <ChevronDown
                className="w-4 h-4 text-[var(--mw-ink-subtle)] shrink-0 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="pt-2.5 pb-1 text-[14.5px] leading-[1.65] text-[var(--mw-ink-muted)]">
              {item.a}{" "}
              {item.q.includes("fails") && (
                <Link href="/help#report-fraud" className="underline text-[var(--mw-ink)]">
                  Report a discrepancy
                </Link>
              )}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
