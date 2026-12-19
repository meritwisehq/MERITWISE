import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Security",
  description: "How MERITWISE safeguards accounts, assessments, payments, and issued certificates.",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="Security"
      title="Platform Security"
      lead="Your learning history, assessments, and certificates are protected by modern security controls at every layer."
      sections={[
        {
          heading: "Protected accounts & private records",
          body: "Passwordless Google sign-in eliminates credential reuse risks. Private notes, study progress, payment receipts, and issued certificates remain accessible strictly to you.",
        },
        {
          heading: "Fair assessment integrity",
          body: "Exam timers, scoring, and payment confirmations are verified securely so every issued certificate reflects genuine achievement.",
        },
      ]}
      cta={{ label: "Report a security concern", href: "/support?category=privacy" }}
    />
  );
}
