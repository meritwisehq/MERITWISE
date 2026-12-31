import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Contact Us",
  description:
    "Contact MERITWISE support for course questions, account access, payments, receipts, or credential enquiries.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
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
          Support
        </p>
        <h1 className="font-editorial text-[40px] sm:text-[56px] leading-[1.03] tracking-[-0.025em] text-[var(--mw-ink)]">
          Contact us
        </h1>
        <p className="text-[16px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[60ch]">
          Send a message to our support team and receive a tracked reference code. You can also
          email us directly at{" "}
          <a
            href="mailto:support@meritwise.in"
            className="text-[var(--mw-ink)] font-medium underline underline-offset-4"
          >
            support@meritwise.in
          </a>
          .
        </p>
      </div>

      <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9">
        <CaseFormClient
          caseType="support"
          defaultName={fullName}
          defaultEmail={user?.email ?? ""}
        />
      </div>
    </div>
  );
}
