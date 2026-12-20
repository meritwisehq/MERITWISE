import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { FaqAccordionClient } from "@/components/public/FaqAccordionClient";

export const metadata = {
  title: "Frequently asked questions",
  description: "Direct answers about MERITWISE courses, payments, assessments, certificates, privacy, and support.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const page = getPublicPage("/faq")!;

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Quick Answers"
      hideSections
      afterLeadSlot={<FaqAccordionClient sections={page.sections} />}
    />
  );
}
