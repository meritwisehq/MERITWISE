"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function VerifyIndexPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim();
    if (!clean) {
      setError("Enter the ID printed on the issued certificate.");
      return;
    }
    setError(null);
    router.push(`/verify/${encodeURIComponent(clean.toUpperCase())}`);
  };

  return (
    <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-14">
      <header className="max-w-[680px] space-y-5">
        <p className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Credential verification
        </p>
        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.06] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 4.8vw, 60px)" }}
        >
          Verify a certificate
        </h1>
        <p className="text-[17px] leading-[1.6] text-[var(--mw-ink-muted)]">
          Enter the credential ID on a MERITWISE Certificate of Completion to check its current
          status. You can verify a record without signing in.
        </p>

        <form onSubmit={handleSubmit} className="pt-2 space-y-3" noValidate>
          <label htmlFor="credential-id-input" className="block text-[13.5px] font-medium text-[var(--mw-ink)]">
            Credential ID
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="credential-id-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Credential ID"
              className="flex-1 h-[52px] px-5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[15px] text-[var(--mw-ink)] placeholder:text-[var(--mw-ink-subtle)]"
            />
            <button
              type="submit"
              className="h-[52px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[15px] inline-flex items-center justify-center gap-2 shrink-0 hover:opacity-90"
            >
              Verify certificate <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {error && (
            <p role="alert" className="text-[13.5px] text-[var(--mw-danger)]">
              {error}
            </p>
          )}
        </form>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-[var(--mw-border)] max-w-[920px]">
        <section className="space-y-2">
          <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">Where to find the ID</h2>
          <p className="text-[15px] leading-[1.65] text-[var(--mw-ink-muted)]">
            Look for Credential ID on the issued document or ask the holder for their verification
            link. If you scan a QR code, check that the address begins with{" "}
            <span className="font-mono text-[13.5px]">https://meritwise.in/verify/</span> before you continue.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">What remains private</h2>
          <p className="text-[15px] leading-[1.65] text-[var(--mw-ink-muted)]">
            The public result does not include the learner’s email address, phone number, marks,
            payment information or private certificate file. There is no public search by learner name.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">What to compare</h2>
          <p className="text-[15px] leading-[1.65] text-[var(--mw-ink-muted)]">
            Check the course title, issue date, credential ID and any displayed recipient information
            against the document you received. The verification service confirms the record. It
            cannot establish who is presenting a copy.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">When a result needs review</h2>
          <p className="text-[15px] leading-[1.65] text-[var(--mw-ink-muted)]">
            A typing error or a temporary service interruption can prevent verification. If a
            document differs from an active record,{" "}
            <Link href="/help#report-fraud" className="underline text-[var(--mw-ink)]">
              report the discrepancy
            </Link>{" "}
            and keep the original file private.
          </p>
        </section>
      </div>
    </div>
  );
}
