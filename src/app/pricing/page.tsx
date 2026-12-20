import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Pricing",
  description: "Transparent all-inclusive INR pricing per course covering lessons, assessment, reassessment, and verified certification.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="Pricing"
      title="One transparent price per course."
      lead="Every MERITWISE course is an all-inclusive enrollment in INR. No separate exam charges, subscriptions, or hidden certification fees."
      sections={[
        {
          heading: "Everything included in one enrollment",
          body: "Your purchase unlocks every learning stage, video lesson, audio briefing, PDF note, presentation deck, resource, progress tracker, personal notes, final assessment, reassessment under course policy, and your verified Certificate of Completion upon passing.",
        },
        {
          heading: "No additional certification charges",
          body: "Once you complete the required lessons, you sit the formal assessment and receive your certificate upon passing with zero extra payment.",
        },
        {
          heading: "Course-specific pricing",
          body: "Each published course displays its exact INR fee and any eligible coupon discounts prior to checkout. Courses still in preparation remain clearly marked until pricing is finalized.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
