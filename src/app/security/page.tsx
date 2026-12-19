import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Platform Security Practices",
  description: "Defense-in-depth across database isolation, private storage, signed webhooks, and strict headers.",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Security"}
      title={"Platform Security Practices"}
      lead={"Defense-in-depth across database isolation, private storage, signed webhooks, and strict headers."}
      sections={[{"heading":"Database & Secret Isolation","body":"PostgreSQL Row Level Security (RLS) protects every exposed table. Answer keys, mail outbox, webhook inbox, and audit events live in a private schema inaccessible to client keys."},{"heading":"Content Security Policy & Cookies","body":"Strict CSP allowlists YouTube, Google Drive, Razorpay, and Cloudflare R2. Secret keys are never bundled into frontend code or committed to Git."}]}
      cta={{"label":"Report a concern","href":"/support?category=privacy"}}
    />
  );
}
