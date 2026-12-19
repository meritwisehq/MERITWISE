import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Report Fraud or Misuse",
  description: "Help protect learners and employers by reporting altered certificates, impersonation, or phishing.",
  alternates: { canonical: "/report-fraud" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Integrity"}
      title={"Report Fraud or Misuse"}
      lead={"Help protect learners and employers by reporting altered certificates, impersonation, or phishing."}
      sections={[{"heading":"What to include","body":"Provide the suspected Credential ID, link/screenshot source, and a short factual summary. All reports generate a tracked non-guessable ticket reference."}]}
      cta={{"label":"Submit fraud report","href":"/support?category=fraud"}}
    />
  );
}
