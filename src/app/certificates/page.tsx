import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Certificate Wallet" };

export default function CertificatesWalletPage() {
  return (
    <StudentShell
      title="Certificate wallet"
      subtitle="Search, preview, download vector PDF/PNG files, or share your verified Certificates of Completion."
    >
      <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
        <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
          Your wallet is empty
        </h2>
        <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-lg mx-auto">
          Certificates appear here automatically once you complete required lessons, pass the
          optional assessment (≥70% default), and the A4 landscape PDF is verified in private
          storage.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/sample-certificate"
            className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
          >
            Preview sample format
          </Link>
          <Link
            href="/courses"
            className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-semibold inline-flex items-center"
          >
            Explore courses
          </Link>
        </div>
      </div>
    </StudentShell>
  );
}
