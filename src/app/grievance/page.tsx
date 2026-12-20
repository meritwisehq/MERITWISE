import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Grievance redressal",
  description: "Submit a formal complaint directly to AXIOMIS TECHNOLOGIES without needing a prior support ticket.",
  alternates: { canonical: "/grievance" },
};

export default async function GrievancePage() {
  const page = getPublicPage("/grievance")!;
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Payments & Redressal"
      parentBreadcrumb={{ label: "Legal Centre", href: "/legal" }}
      isPolicy
      afterLeadSlot={
        <CaseFormClient
          caseType="grievance"
          defaultName={fullName}
          defaultEmail={user?.email ?? ""}
        />
      }
    />
  );
}
