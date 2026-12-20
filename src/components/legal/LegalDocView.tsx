import React from "react";
import type { LegalDocument } from "@/lib/data/legal-docs";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export function LegalDocView({
  doc,
  afterLeadSlot,
  bottomSlot,
}: {
  doc: LegalDocument;
  afterLeadSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
}) {
  const page = getPublicPage(doc.route) ?? {
    path: doc.route,
    title: doc.title,
    lead: doc.summary,
    canonical: `https://meritwise.in${doc.route}`,
    status: "review_required",
    actions: [],
    sections: doc.sections,
  };

  return (
    <PublicPageLayout
      page={page}
      eyebrow={doc.category}
      parentBreadcrumb={{ label: "Legal Centre", href: "/legal" }}
      breadcrumbLabel={doc.title}
      isPolicy
      afterLeadSlot={afterLeadSlot}
      bottomSlot={bottomSlot}
    />
  );
}
