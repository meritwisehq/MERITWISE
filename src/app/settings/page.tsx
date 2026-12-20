import React from "react";
import { StudentShell } from "@/components/layout/StudentShell";
import { SettingsFormClient } from "@/components/student/SettingsFormClient";
import { getStudentProfile } from "@/lib/data/student-activity";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const profile = await getStudentProfile();

  return (
    <StudentShell
      title="Settings"
      subtitle="Appearance, daily learning goals, privacy controls, data export, and account deletion requests."
    >
      <SettingsFormClient
        isSignedIn={Boolean(profile)}
        initialDailyGoal={profile?.dailyGoalMinutes ?? 30}
        initialPassportPublic={profile?.passportPublic ?? false}
        initialLeaderboardOptIn={profile?.leaderboardOptIn ?? false}
      />
    </StudentShell>
  );
}
