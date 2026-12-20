import React from "react";
import { getLegalDocBySlug } from "@/lib/data/legal-docs";
import { LegalDocView } from "@/components/legal/LegalDocView";
import { ManageCookiesButton } from "@/components/public/ManageCookiesButton";

export const metadata = {
  title: "Cookies and local storage",
  description: "Essential storage vs optional preferences and analytics controls on MERITWISE.",
  alternates: { canonical: "/cookie-policy" },
};

export default function CookiePolicyPage() {
  const doc = getLegalDocBySlug("cookie-policy")!;
  return (
    <LegalDocView
      doc={doc}
      afterLeadSlot={
        <div className="rounded-[16px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Essential storage stays on to keep sign-in and security working. Manage optional choices anytime.
          </p>
          <ManageCookiesButton label="Manage preferences" />
        </div>
      }
    />
  );
}
