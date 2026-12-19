import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "About MERITWISE Certificates",
  description: "Issued strictly upon completing required lessons and passing the formal assessment.",
  alternates: { canonical: "/certification" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Credentials"}
      title={"About MERITWISE Certificates"}
      lead={"Issued strictly upon completing required lessons and passing the formal assessment."}
      sections={[{"heading":"Permanent A4 Vector PDF","body":"Each earned certificate carries the authentic all-gold MERITWISE mark, watermark, unique non-sequential Credential ID, and scannable QR code linked to https://meritwise.in/verify/{code}."},{"heading":"Honest Scope","body":"MERITWISE certificates confirm completion of our curriculum and assessment. They do not imply government accreditation, university credit, or guaranteed employment."}]}
      cta={{"label":"Preview sample certificate","href":"/sample-certificate"}}
    />
  );
}
