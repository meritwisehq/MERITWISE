import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Grievance Redressal",
  description:
    "Submit a formal grievance or copyright notice to MERITWISE with tracked acknowledgment.",
  alternates: { canonical: "/grievance" },
};

export default async function GrievancePage() {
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
          Formal Resolution
        </p>
        <h1 className="font-editorial text-[40px] sm:text-[56px] leading-[1.03] tracking-[-0.025em] text-[var(--mw-ink)]">
          Grievance redressal
        </h1>
        <p className="text-[16px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[60ch]">
          File a formal grievance or intellectual property notice. Every submission generates a
          reference code with documented acknowledgment and resolution timelines.
        </p>
      </div>

      <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9">
        <CaseFormClient
          caseType="grievance"
          defaultName={fullName}
          defaultEmail={user?.email ?? ""}
        />
      </div>
    </div>
  );
}
