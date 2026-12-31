import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Career Guides",
  description: "Honest, practical skill-path guides for learners in India exploring technology, analytics, and design.",
  alternates: { canonical: "/career-guides" },
};

export default function CareerGuidesPage() {
  return (
    <InfoPage
      eyebrow="Pathways"
      title="Career Guides"
      lead="Clear skill maps showing prerequisites, core tools, and typical learning progression — without inflated salary claims or guaranteed placement promises."
      sections={[
        {
          heading: "Choose a discipline",
          body: "Explore our Schools (/schools) to see how Computer Science, Design, and Management tracks group foundational and applied programs.",
        },
        {
          heading: "Build verifiable proof",
          body: "Focus on completing real coursework and passing timed assessments. Employers can verify issued MERITWISE credentials instantly at /verify.",
        },
      ]}
      cta={{ label: "Browse schools", href: "/schools" }}
    />
  );
}
