import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "About MERITWISE",
  description:
    "MERITWISE is a digital learning and professional certification platform — a product of AXIOMIS TECHNOLOGIES.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="A Product of AXIOMIS TECHNOLOGIES"
      title="About MERITWISE"
      lead="A premium digital learning and professional certification platform, owned and operated by AXIOMIS TECHNOLOGIES (axiomis.in). Learn smarter. Achieve more."
      sections={[
        {
          heading: "Bridging academia and industry",
          body: "MERITWISE is designed to bridge the gap between academic knowledge and industry-relevant competencies through structured, self-paced learning for students, graduates, and working professionals.",
        },
        {
          heading: "Three core domains",
          body: "Technology (Artificial Intelligence, Generative AI, Data Science, Full-Stack Development, Cloud Computing and more), Core Engineering (VLSI, Semiconductor Engineering, Embedded Systems, IoT and Electronics), and Business (Financial Modelling, Business Communication, Entrepreneurship and Startup Management).",
        },
        {
          heading: "Outcome-driven learning",
          body: "Curated video lectures, comprehensive digital textbooks, module-wise assessments, learning analytics, and verifiable professional certifications upon successful course completion.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
