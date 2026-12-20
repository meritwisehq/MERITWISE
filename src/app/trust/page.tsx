import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Trust Centre",
  description: "How MERITWISE protects learner privacy, assessment fairness, and credential authenticity.",
  alternates: { canonical: "/trust" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="Trust Centre"
      title="Built for trust and authenticity"
      lead="All-inclusive enrollment, protected learning materials, fair assessments, private learner records, and instant public verification."
      sections={[
        {
          heading: "Privacy-first verification",
          body: "Checking a certificate displays only essential credential facts while keeping personal contact information and exam scores completely private.",
        },
        {
          heading: "Clear communication",
          body: "We keep your inbox quiet by sending only essential payment receipts and certificate-ready notifications.",
        },
      ]}
      cta={{ label: "Verify a certificate", href: "/verify" }}
    />
  );
}
