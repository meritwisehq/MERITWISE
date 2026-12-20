import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { NotificationsClient, type NotificationItem } from "@/components/student/NotificationsClient";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "In-App Notifications" };

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  let items: NotificationItem[] = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("notifications")
        .select("id, title, body, href, read_at, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      items = (data ?? []).map((n) => ({
        id: String(n.id),
        title: String(n.title),
        body: String(n.body),
        href: n.href ? String(n.href) : null,
        readAt: n.read_at ? String(n.read_at) : null,
        createdAt: String(n.created_at),
      }));
    }
  }

  return (
    <StudentShell
      title="Notifications"
      subtitle="Course updates, reminders, and support replies appear right here so your inbox stays calm and uncluttered."
    >
      {!user ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Sign in with Google to view your notifications.
          </p>
          <Link
            href="/login?next=/notifications"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : (
        <NotificationsClient initial={items} />
      )}
    </StudentShell>
  );
}
