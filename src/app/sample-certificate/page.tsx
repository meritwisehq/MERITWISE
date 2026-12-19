import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CredentialFrame } from "@/components/glass/CredentialFrame";

export const metadata = {
  title: "Sample Certificate Preview",
  description: "Preview the A4 landscape MERITWISE Certificate of Completion design. Sample previews carry no valid QR code.",
};

export default function SampleCertificatePage() {
  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 py-12 space-y-8">
      <div className="max-w-2xl space-y-3">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Credential Format
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] leading-tight text-[var(--mw-ink)]">
          Sample Certificate of Completion
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)]">
          Real issued certificates are rendered as selectable vector PDFs at A4 landscape
          (297 × 210 mm) with the authentic all-gold MERITWISE mark, subtle watermark, and a
          scannable QR code linked strictly to <span className="font-mono text-[14px]">https://meritwise.in/verify/&#123;code&#125;</span>.
          Sample previews never display a valid QR code.
        </p>
      </div>

      <CredentialFrame
        isSample
        recipientName="Sample Learner Name"
        courseTitle="Accessible Web Interfaces"
        credentialCode="SAMPLE — NOT ISSUED"
        issueDate="A4 Landscape · 297 × 210 mm"
        classification="Distinction (Illustrative)"
      />

      <div className="flex flex-wrap gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px]"
        >
          Start learning free <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/verify"
          className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-medium text-[14.5px]"
        >
          Try verification lookup
        </Link>
      </div>
    </div>
  );
}
