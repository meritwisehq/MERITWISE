import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { NotesClient, type SavedNoteItem } from "@/components/student/NotesClient";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private Notes & Bookmarks" };

export default async function NotesPage() {
  const user = await getCurrentUser();
  const items: SavedNoteItem[] = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const [notesRes, bookmarksRes] = await Promise.all([
        supabase
          .from("lesson_notes")
          .select("id, lesson_id, timestamp_seconds, body, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("bookmarks")
          .select("id, lesson_id, timestamp_seconds, label, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(100),
      ]);

      const lessonIds = Array.from(
        new Set([
          ...(notesRes.data ?? []).map((n) => String(n.lesson_id)),
          ...(bookmarksRes.data ?? []).map((b) => String(b.lesson_id)),
        ])
      );

      let lessonTitles = new Map<string, string>();
      if (lessonIds.length > 0) {
        const { data: lessons } = await supabase
          .from("lessons")
          .select("id, title")
          .in("id", lessonIds);
        lessonTitles = new Map((lessons ?? []).map((l) => [String(l.id), String(l.title)]));
      }

      for (const n of notesRes.data ?? []) {
        items.push({
          id: String(n.id),
          kind: "note",
          lessonTitle: lessonTitles.get(String(n.lesson_id)) ?? "Lesson",
          timestampSeconds:
            n.timestamp_seconds !== null && n.timestamp_seconds !== undefined
              ? Number(n.timestamp_seconds)
              : null,
          text: String(n.body),
          createdAt: String(n.created_at),
        });
      }

      for (const b of bookmarksRes.data ?? []) {
        items.push({
          id: String(b.id),
          kind: "bookmark",
          lessonTitle: lessonTitles.get(String(b.lesson_id)) ?? "Lesson",
          timestampSeconds:
            b.timestamp_seconds !== null && b.timestamp_seconds !== undefined
              ? Number(b.timestamp_seconds)
              : null,
          text: b.label ? String(b.label) : "Bookmarked moment",
          createdAt: String(b.created_at),
        });
      }

      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }

  return (
    <StudentShell
      title="Private notes"
      subtitle="Your timestamped notes and playback bookmarks, visible only to your account."
    >
      {!user ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Sign in with Google to access your private notes and bookmarks.
          </p>
          <Link
            href="/login?next=/notes"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : (
        <NotesClient initial={items} />
      )}
    </StudentShell>
  );
}
