import React from "react";
import { getPolicyDirectory, getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { LegalDirectoryClient } from "@/components/public/LegalDirectoryClient";

export const metadata = {
  title: "Legal Centre",
  description: "Policies, privacy information, payment terms, and redressal documents for MERITWISE.",
  alternates: { canonical: "/legal" },
};

export default function LegalIndexPage() {
  const page = getPublicPage("/legal")!;
  const groups = getPolicyDirectory();

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Governance & Policies"
      hideSections
      afterLeadSlot={<LegalDirectoryClient groups={groups} />}
    />
  );
}
