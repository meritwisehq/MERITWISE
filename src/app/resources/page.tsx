import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Learning Resources",
  description: "Original guides, roadmaps, and reference glossaries supporting self-paced study.",
  alternates: { canonical: "/resources" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Library"}
      title={"Learning Resources"}
      lead={"Original guides, roadmaps, and reference glossaries supporting self-paced study."}
      sections={[{"heading":"Curated study paths","body":"Browse structured learning roadmaps (/roadmaps) and plain-English technical definitions (/glossary). Only reviewed material is published."}]}
      cta={{"label":"Explore courses","href":"/courses"}}
    />
  );
}
