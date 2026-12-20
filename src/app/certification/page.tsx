import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Certification",
  description:
    "Eligibility, assessment rules, passing criteria, reassessment, certificate issuance, download, corrections, and verification on MERITWISE.",
  alternates: { canonical: "/certification" },
};

export default function CertificationPage() {
  const cert = getPublicPage("/certification")!;
  const certPolicy = getPublicPage("/certification-policy")!;
  const assessment = getPublicPage("/assessment-policy")!;
  const integrity = getPublicPage("/academic-integrity")!;

  const consolidated = {
    ...cert,
    actions: [
      { label: "Verify certificate", target: "/verify" },
      { label: "Explore courses", target: "/courses" },
    ],
    sections: [
      ...cert.sections,
      ...assessment.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "assessment" : `assessment-${s.anchor}`,
      })),
      ...certPolicy.sections.map((s) => ({
        ...s,
        anchor: `policy-${s.anchor}`,
      })),
      ...integrity.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "integrity" : `integrity-${s.anchor}`,
      })),
    ],
  };

  return <PublicPageLayout page={consolidated} eyebrow="Certification" />;
}
