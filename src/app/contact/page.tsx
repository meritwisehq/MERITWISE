import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Contact us",
  description: "Contact MERITWISE support for enrolment, learning, payment, refund, assessment, or privacy requests.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const page = getPublicPage("/contact")!;
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Support"
      afterLeadSlot={
        <CaseFormClient
          caseType="support"
          defaultTopic={topic || "pre-enrolment"}
          defaultName={fullName}
          defaultEmail={user?.email ?? ""}
        />
      }
    />
  );
}
