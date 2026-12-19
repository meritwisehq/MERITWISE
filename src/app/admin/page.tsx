import React from "react";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { getIntegrationDiagnostics } from "@/lib/env";
import { getPublishedCourses } from "@/lib/data/catalogue-source";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal-docs";

export const metadata = {
  title: "Admin Operations Console",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const diagnostics = getIntegrationDiagnostics();
  const { courses } = await getPublishedCourses();

  return (
    <AdminConsoleClient
      diagnostics={diagnostics}
      courseCount={courses.length}
      legalCount={LEGAL_DOCUMENTS.length}
    />
  );
}
