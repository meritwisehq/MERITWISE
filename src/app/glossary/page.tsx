import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "MERITWISE Glossary",
  description: "Plain-English definitions of key learning, credential, and web engineering terms.",
  alternates: { canonical: "/glossary" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Reference"}
      title={"MERITWISE Glossary"}
      lead={"Plain-English definitions of key learning, credential, and web engineering terms."}
      sections={[{"heading":"Unique Coverage","body":"The deduplicated fraction of required video or audio duration genuinely played without skipping ahead."},{"heading":"IST (Asia/Kolkata)","body":"India Standard Time (UTC+05:30). All streak boundaries and analytics reporting buckets use IST."},{"heading":"Superseded Credential","body":"An older issued certificate version replaced through an audited reissue (such as a verified spelling correction)."}]}
      
    />
  );
}
