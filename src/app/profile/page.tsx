import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { ProfileFormClient } from "@/components/student/ProfileFormClient";
import { getStudentProfile } from "@/lib/data/student-activity";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await getStudentProfile();

  return (
    <StudentShell
      title="Profile"
      subtitle="Confirm your certificate name accurately before checkout or credential issuance. College, city, and state are optional."
    >
      {!profile ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Sign in with Google to manage your profile and legal certificate name.
          </p>
          <Link
            href="/login?next=/profile"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : (
        <ProfileFormClient initial={profile} />
      )}
    </StudentShell>
  );
}
