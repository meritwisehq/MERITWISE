import React from "react";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "In-App Notifications" };

export default function NotificationsPage() {
  return (
    <StudentShell
      title="Notifications"
      subtitle="Course updates, reminders, and support replies appear right here so your inbox stays calm and uncluttered."
    >
      <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
        You&apos;re all caught up. Only payment receipts and first certificate-ready messages are
        ever sent by email.
      </div>
    </StudentShell>
  );
}
