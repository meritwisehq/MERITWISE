import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { HelpCentreClient } from "@/components/public/HelpCentreClient";

export const metadata = {
  title: "Help Centre",
  description: "Step-by-step guides for finding your course, resolving payment issues, assessments, and certificates.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  const page = getPublicPage("/help")!;

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Support"
      hideSections
      afterLeadSlot={<HelpCentreClient sections={page.sections} />}
    />
  );
}
