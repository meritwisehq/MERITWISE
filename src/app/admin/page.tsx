import React from "react";
import Link from "next/link";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { getIntegrationDiagnostics } from "@/lib/env";
import { getAdminCatalogue } from "@/lib/data/catalogue-source";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal-docs";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Admin Operations Console",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;

  if (!supabase || !user) {
    return (
      <div className="min-h-[80svh] flex items-center justify-center px-5">
        <div className="max-w-md w-full rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 text-center space-y-4">
          <h1 className="text-[24px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Administrator sign-in required
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
            Sign in with your authorized MERITWISE administrator account to manage schools,
            categories, courses, and curriculum records.
          </p>
          <Link
            href="/login?next=/admin"
            className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium"
          >
            Sign in with Google
          </Link>
        </div>
      </div>
    );
  }

  const { data: roleRows } = await supabase
    .from("staff_roles")
    .select("role")
    .eq("user_id", user.id);

  if (!roleRows || roleRows.length === 0) {
    return (
      <div className="min-h-[80svh] flex items-center justify-center px-5">
        <div className="max-w-md w-full rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 text-center space-y-4">
          <h1 className="text-[24px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Access restricted
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
            Your signed-in account does not hold administrator privileges for the MERITWISE Admin
            Portal.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[46px] px-7 rounded-full border border-[var(--mw-border-strong)] text-[14.5px] font-medium"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  const diagnostics = getIntegrationDiagnostics();
  const { schools, categories, courses } = await getAdminCatalogue();

  return (
    <AdminConsoleClient
      diagnostics={diagnostics}
      courseCount={courses.length}
      legalCount={LEGAL_DOCUMENTS.length}
      initialSchools={schools}
      initialCategories={categories}
      initialCourses={courses}
    />
  );
}
