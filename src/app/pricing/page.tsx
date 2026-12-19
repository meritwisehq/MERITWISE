import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Certification fees",
  description: "Self-paced learning is always free. Transparent INR pricing applies strictly to optional certification assessments.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="Transparent Pricing"
      title="Learning is free. Certification is optional."
      lead="No subscriptions, no hidden checkout charges, no forced certificates, and no artificial deadlines."
      sections={[
        {
          heading: "Self-paced courses — ₹0",
          body: "Every published lesson, audio briefing, reading guide, and slide deck is freely available without payment.",
        },
        {
          heading: "Optional certification assessment",
          body: "Each course clearly shows its optional assessment fee in INR before you start and again at checkout. You can finish learning and return months later to certify.",
        },
        {
          heading: "Vouchers & free retries",
          body: "Eligible scholarships and vouchers apply directly at checkout. Retaking an assessment after a short cooldown is included at no extra cost under our standard policy.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
