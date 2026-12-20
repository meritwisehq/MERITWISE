import React from "react";
import Link from "next/link";
import { Award, BookOpen, CheckCircle2, ClipboardCheck, Receipt } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { getCurrentUser } from "@/lib/supabase/server";
import { getStudentHistory } from "@/lib/data/student-activity";

export const dynamic = "force-dynamic";
export const metadata = { title: "Permanent Learning History" };

const ICON_MAP = {
  enrollment: BookOpen,
  payment: Receipt,
  lesson_completed: CheckCircle2,
  assessment: ClipboardCheck,
  certificate: Award,
} as const;

export default async function HistoryPage() {
  const user = await getCurrentUser();
  const events = user ? await getStudentHistory() : [];

  return (
    <StudentShell
      title="Permanent history"
      subtitle="Timeline of your enrollments, payments, lesson completions, assessments, and certificates."
    >
      {!user ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Sign in with Google to view your synchronized activity history.
          </p>
          <Link
            href="/login?next=/history"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : events.length === 0 ? (
        <div className="mw-surface rounded-[22px] p-8 space-y-2 text-center">
          <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">No recorded events yet</h2>
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Your enrollments, verified payments, completed lessons, assessment attempts, and issued
            certificates appear here automatically.
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-[var(--mw-border)] rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
          {events.map((ev) => {
            const Icon = ICON_MAP[ev.type];
            return (
              <li key={ev.id} className="p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[var(--mw-bg-alt)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">{ev.title}</p>
                    <p className="text-[13px] text-[var(--mw-ink-muted)]">
                      {ev.detail} ·{" "}
                      {new Intl.DateTimeFormat("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(ev.timestamp))}
                    </p>
                  </div>
                </div>
                {ev.href && (
                  <Link
                    href={ev.href}
                    className="text-[13px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] underline underline-offset-4 shrink-0"
                  >
                    View
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </StudentShell>
  );
}
