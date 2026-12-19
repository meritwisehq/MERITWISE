import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Learning Roadmaps",
  description: "Clear step-by-step sequences across web engineering, analytics, and interface design.",
  alternates: { canonical: "/roadmaps" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Study Paths"}
      title={"Learning Roadmaps"}
      lead={"Clear step-by-step sequences across web engineering, analytics, and interface design."}
      sections={[{"heading":"Web Accessibility Track","body":"Begin with Accessible Web Interfaces: master semantic HTML, keyboard focus order, accessible form errors, and WCAG 2.2 AA contrast."},{"heading":"Data Foundations Track","body":"Start with SQL for Data Analysis: understand NULL logic, safe joins, aggregations, and transparent metric denominators."}]}
      cta={{"label":"Start a free course","href":"/courses"}}
    />
  );
}
