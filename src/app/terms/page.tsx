import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Terms of Use",
  description:
    "Consolidated legal information, terms of use, digital delivery, acceptable use, academic integrity, and intellectual property policies for MERITWISE.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const terms = getPublicPage("/terms")!;
  const legalInfo = getPublicPage("/legal-information")!;
  const delivery = getPublicPage("/shipping-delivery")!;
  const acceptable = getPublicPage("/acceptable-use")!;
  const disclaimer = getPublicPage("/disclaimer")!;
  const conduct = getPublicPage("/code-of-conduct")!;
  const promo = getPublicPage("/promotional-terms")!;
  const integrity = getPublicPage("/academic-integrity")!;
  const ip = getPublicPage("/intellectual-property")!;

  const consolidated = {
    ...terms,
    actions: [
      { label: "Privacy Policy", target: "/privacy" },
      { label: "Refund Policy", target: "/refund-policy" },
    ],
    sections: [
      ...legalInfo.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "legal-information" : `legal-${s.anchor}`,
      })),
      ...terms.sections,
      ...delivery.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "digital-delivery" : `delivery-${s.anchor}`,
      })),
      ...acceptable.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "acceptable-use" : `acceptable-${s.anchor}`,
      })),
      ...disclaimer.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "disclaimer" : `disclaimer-${s.anchor}`,
      })),
      ...conduct.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "code-of-conduct" : `conduct-${s.anchor}`,
      })),
      ...promo.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "promotional-terms" : `promo-${s.anchor}`,
      })),
      ...integrity.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "academic-integrity" : `integrity-${s.anchor}`,
      })),
      ...ip.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "intellectual-property" : `ip-${s.anchor}`,
      })),
    ],
  };

  return <PublicPageLayout page={consolidated} eyebrow="Legal" isPolicy />;
}
