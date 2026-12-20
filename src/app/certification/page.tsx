import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "About Credentials",
  description: "Understand how MERITWISE Certificates of Completion are included with enrollment, earned by assessment, and verified online.",
  alternates: { canonical: "/certification" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="Credentials"
      title="About MERITWISE Certificates"
      lead="Included with every course enrollment and earned strictly by completing mandatory coursework and passing the final assessment."
      sections={[
        {
          heading: "No separate certificate fee",
          body: "Assessment, reassessment under course policy, certificate generation, private wallet storage, and public QR verification are all included in your original course purchase.",
        },
        {
          heading: "Earned strictly by mastery",
          body: "Purchasing a course unlocks learning access only—it never issues a certificate automatically. Certificates are issued exclusively after completing required lessons and passing the formal assessment.",
        },
        {
          heading: "Honest representation",
          body: "MERITWISE issues Certificates of Completion recognizing mastery of our curriculum and assessment. They do not represent university credit, government accreditation, or guaranteed placement.",
        },
      ]}
      cta={{ label: "Verify a certificate", href: "/verify" }}
    />
  );
}
