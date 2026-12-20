import React from "react";
import { ShieldAlert } from "lucide-react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Report suspected fraud",
  description: "Alert AXIOMIS TECHNOLOGIES about suspected impersonation, misuse, or fraudulent payment requests.",
  alternates: { canonical: "/report-fraud" },
};

export default async function ReportFraudPage() {
  const page = getPublicPage("/report-fraud")!;
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Fraud & Impersonation"
      topSlot={
        <div
          role="alert"
          className="rounded-[18px] border border-[var(--mw-danger)]/40 bg-[var(--mw-danger-bg)] p-5 sm:p-6 flex items-start gap-3.5"
        >
          <ShieldAlert className="w-5 h-5 text-[var(--mw-danger)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-[14.5px]">
            <p className="font-semibold text-[var(--mw-ink)]">
              If money may have been taken, act immediately.
            </p>
            <p className="text-[var(--mw-ink-muted)]">
              Contact your bank first. In India, call{" "}
              <a href="tel:1930" className="font-semibold underline text-[var(--mw-ink)]">
                1930
              </a>{" "}
              and report at{" "}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline text-[var(--mw-ink)]"
              >
                cybercrime.gov.in
              </a>
              . Do not wait for a MERITWISE response before reporting suspected financial fraud.
            </p>
          </div>
        </div>
      }
      afterLeadSlot={
        <CaseFormClient
          caseType="fraud"
          defaultName={fullName}
          defaultEmail={user?.email ?? ""}
        />
      }
    />
  );
}
