import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Certificate Wallet" };

export default function CertificatesWalletPage() {
  return (
    <StudentShell
      title="Certificates"
      subtitle="Access, download, and share your verified Certificates of Completion."
    >
      <div className="py-16 px-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-center space-y-4">
        <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          No certificates issued yet
        </h2>
        <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[460px] mx-auto">
          Earned certificates appear here automatically once you complete the required lessons and
          pass the optional assessment.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-3">
          <Link
            href="/courses"
            className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center hover:opacity-90 transition-opacity"
          >
            Explore courses
          </Link>
          <Link
            href="/verify"
            className="min-h-[46px] px-6 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium text-[var(--mw-ink)] inline-flex items-center hover:bg-[var(--mw-ink)]/[0.04] transition-colors"
          >
            Verify a credential
          </Link>
        </div>
      </div>
    </StudentShell>
  );
}
