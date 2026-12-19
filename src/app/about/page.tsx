import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "About MERITWISE",
  description: "An independent online learning and optional certification platform built for learners in India.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="About"
      title="About MERITWISE"
      lead="An independent online learning and optional certification platform built for learners in India."
      sections={[
        {
          heading: "Our belief",
          body: "High-quality education should be open to everyone without paywalls or pressure. Formal assessment and long-term verification remain optional and transparently priced.",
        },
        {
          heading: "Calm, learner-first experience",
          body: "No distracting pop-ups, no spam, and no artificial urgency — just thoughtfully structured courses, clear standards, and credentials you can stand behind.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
