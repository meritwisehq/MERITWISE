import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Tutorials",
  description: "Concise, reviewed walkthroughs and applied reference guides supporting MERITWISE learners.",
  alternates: { canonical: "/tutorials" },
};

export default function TutorialsPage() {
  return (
    <InfoPage
      eyebrow="Applied Guides"
      title="Tutorials"
      lead="Step-by-step reference walkthroughs connected to MERITWISE schools and courses. New tutorials appear here only after editorial and technical review."
      sections={[
        {
          heading: "Browse structured courses",
          body: "Full video lectures, audio briefings, PDF notes, and assessments live inside our enrolled course studio. Explore the complete catalogue to pick a track.",
        },
        {
          heading: "Quick reference glossary",
          body: "Looking for a concise definition? Visit /glossary for plain-English explanations across web engineering, SQL, and interface design.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
