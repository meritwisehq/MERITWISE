import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Contact & Support",
  description: "Submit a tracked support or grievance ticket in-app. Official operator contact details will be displayed once approved before launch.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Contact"}
      title={"Contact & Support"}
      lead={"Submit a tracked support or grievance ticket in-app. Official operator contact details will be displayed once approved before launch."}
      sections={[{"heading":"In-app Ticket Tracking","body":"Every inquiry receives a unique MW-TKT reference code. Formal grievances target acknowledgement within 48 hours and resolution within one month."}]}
      cta={{"label":"Open support ticket","href":"/support"}}
    />
  );
}
