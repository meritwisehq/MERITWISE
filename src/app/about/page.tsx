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
      eyebrow={"About"}
      title={"About MERITWISE"}
      lead={"An independent online learning and optional certification platform built for learners in India."}
      sections={[{"heading":"Why we built this model","body":"Knowledge should stay open and accessible on everyday Indian mobile networks. Formal assessment and long-term verification infrastructure remain optional and transparently priced."},{"heading":"Calm, respectful engineering","body":"Zero dark patterns, zero spam emails (strictly two transactional triggers), and zero fabricated social proof."}]}
      cta={{"label":"Explore courses","href":"/courses"}}
    />
  );
}
