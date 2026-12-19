import React from "react";
import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { CredentialFrame } from "@/components/glass/CredentialFrame";

export const metadata = {
  title: "Sample Certificate",
  description:
    "Preview the MERITWISE Certificate of Completion awarded upon completing coursework and passing the formal assessment.",
};

export default function SampleCertificatePage() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 sm:px-8 py-12 space-y-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
          Credentials
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] leading-tight text-[var(--mw-ink)]">
          Sample Certificate
        </h1>
        <p className="text-[16.5px] leading-relaxed text-[var(--mw-ink-muted)]">
          Earned certificates carry your verified name, achievement standing, issue date, embossed
          MERITWISE seal, and instant QR verification. This preview is clearly marked as a sample
          and does not represent an issued credential.
        </p>
      </div>

      <CredentialFrame
        sweep
        isSample
        recipientName="Ananya Deshmukh"
        courseTitle="Accessible Web Interfaces"
        issueDate="14 December 2026"
        classification="Distinction"
      />

      <div className="flex flex-wrap gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] mw-press"
        >
          Explore courses <ArrowRight className="w-4 h-4" />
        </Link>
        <a
          href="/api/credentials/sample-pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full mw-glass font-medium text-[14.5px] text-[var(--mw-ink)] mw-press"
        >
          <Download className="w-4 h-4" />
          Download sample
        </a>
        <Link
          href="/verify"
          className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-medium text-[14.5px]"
        >
          Verify a certificate
        </Link>
      </div>
    </div>
  );
}
