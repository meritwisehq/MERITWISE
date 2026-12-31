import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Interview Preparation",
  description: "Structured preparation guides aligned with MERITWISE courses in engineering, analytics, and design.",
  alternates: { canonical: "/interview-preparation" },
};

export default function InterviewPreparationPage() {
  return (
    <InfoPage
      eyebrow="Career Prep"
      title="Interview Preparation"
      lead="Practical concept reviews and structured checklists mapped directly to our curriculum modules. Published only after faculty review."
      sections={[
        {
          heading: "Start from strong fundamentals",
          body: "Review our Learning Roadmaps (/roadmaps) and Glossary (/glossary) to strengthen core vocabulary before technical screens and case discussions.",
        },
        {
          heading: "Evidence over buzzwords",
          body: "Pair every project claim with measurable outcomes and clear reasoning. Completed MERITWISE certificates verify assessment mastery without promising job placement.",
        },
      ]}
      cta={{ label: "Explore roadmaps", href: "/roadmaps" }}
    />
  );
}
