import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Report Fraud",
  description:
    "Report counterfeit MERITWISE certificates, impersonation, or unauthorized payment requests.",
  alternates: { canonical: "/report-fraud" },
};

export default async function ReportFraudPage() {
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <div className="space-y-4">
        <Link
          href="/help"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Help Centre
        </Link>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Trust &amp; Safety
        </p>
        <h1 className="font-editorial text-[40px] sm:text-[56px] leading-[1.03] tracking-[-0.025em] text-[var(--mw-ink)]">
          Report fraud
        </h1>
        <p className="text-[16px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[60ch]">
          If you encountered a suspicious payment link, impersonation message, or forged credential
          claiming to be from MERITWISE, submit the details below for priority review.
        </p>
      </div>

      <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9">
        <CaseFormClient
          caseType="fraud"
          defaultName={fullName}
          defaultEmail={user?.email ?? ""}
        />
      </div>
    </div>
  );
}
