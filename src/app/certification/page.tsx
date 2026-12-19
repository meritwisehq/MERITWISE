import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "About Credentials",
  description: "Understand how MERITWISE Certificates of Completion are earned, presented, and verified.",
  alternates: { canonical: "/certification" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="Credentials"
      title="About MERITWISE Certificates"
      lead="Earned strictly by completing required coursework and passing the formal assessment."
      sections={[
        {
          heading: "Crafted for lasting recognition",
          body: "Every issued certificate features your verified name, course title, achievement standing, embossed MERITWISE seal, unique Credential ID, and scannable QR code.",
        },
        {
          heading: "Honest representation",
          body: "MERITWISE issues Certificates of Completion recognizing mastery of our curriculum and assessment. They do not represent university credit, government accreditation, or guaranteed placement.",
        },
      ]}
      cta={{ label: "View sample certificate", href: "/sample-certificate" }}
    />
  );
}
