import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Built for verification and learner trust",
  description: "Every core invariant — free lessons, server-side grading, raw-byte webhook checks, and two-email restraint — is enforced in code.",
  alternates: { canonical: "/trust" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Trust Centre"}
      title={"Built for verification and learner trust"}
      lead={"Every core invariant — free lessons, server-side grading, raw-byte webhook checks, and two-email restraint — is enforced in code."}
      sections={[{"heading":"Privacy-first verification","body":"Public credential checks disclose only minimal consented fields. Individual /verify/{code} URLs are noindex and excluded from sitemap.xml."},{"heading":"Transparent drafts","body":"Legal policies are visibly marked DRAFT until final operator details and qualified counsel review are recorded."}]}
      cta={{"label":"Verify a certificate","href":"/verify"}}
    />
  );
}
