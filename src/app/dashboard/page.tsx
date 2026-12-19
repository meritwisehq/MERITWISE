import React from "react";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, Compass, Flame } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { ActivityGrid } from "@/components/glass/ActivityGrid";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { getCurrentUser } from "@/lib/supabase/server";
import { getPublishedCourses } from "@/lib/data/catalogue-source";

export const metadata = { title: "Student Dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const { courses } = await getPublishedCourses();

  return (
    <StudentShell
      title="Overview"
      subtitle={
        user
          ? `Welcome back. Your progress and credentials stay synced across devices.`
          : `Sign in with Google to persist cross-device progress, history, and earned credentials.`
      }
    >
      {!user && (
        <GlassSurface className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">
              Welcome to your learning workspace
            </h2>
            <p className="text-[14px] text-[var(--mw-ink-muted)]">
              All lessons are free to explore anytime. Sign in with Google to save your progress
              across devices, build your golden streak, and access optional certification.
            </p>
          </div>
          <Link
            href="/login?next=/dashboard"
            className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-semibold inline-flex items-center gap-2 shrink-0"
          >
            Sign in with Google <ArrowRight className="w-4 h-4" />
          </Link>
        </GlassSurface>
      )}

      {/* Honest zero-state summary cards (never fabricated production stats) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Active courses", value: "0", icon: BookOpen, note: "Start any free course" },
          { label: "Current streak (IST)", value: "0 days", icon: Flame, note: "1st completion counts" },
          { label: "Issued certificates", value: "0", icon: Award, note: "Earned by passing exam" },
        ].map(({ label, value, icon: Icon, note }) => (
          <div key={label} className="mw-surface rounded-[20px] p-5 space-y-2">
            <div className="flex items-center justify-between text-[13px] text-[var(--mw-ink-muted)]">
              <span>{label}</span>
              <Icon className="w-4 h-4 text-[var(--mw-deep-gold)]" />
            </div>
            <p className="text-[28px] font-semibold tabular text-[var(--mw-ink)]">{value}</p>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">{note}</p>
          </div>
        ))}
      </div>

      {/* Golden Streak Calendar (empty genuine state until real completions occur) */}
      <ActivityGrid records={[]} />

      {/* Course Discovery Card */}
      <section className="mw-surface rounded-[22px] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-[var(--mw-deep-gold)]" />
            <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">
              Recommended starting points
            </h2>
          </div>
          <Link href="/courses" className="text-[13.5px] text-[var(--mw-deep-gold)] font-medium hover:underline">
            Explore all courses
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.slice(0, 2).map((c) => (
            <Link
              key={c.id}
              href={`/course/${c.slug}`}
              className="p-4 rounded-[16px] border border-[var(--mw-border)] hover:border-[var(--mw-gold)]/55 transition-colors space-y-1.5"
            >
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--mw-deep-gold)]">
                {c.categoryName}
              </span>
              <h3 className="text-[16px] font-semibold text-[var(--mw-ink)]">{c.title}</h3>
              <p className="text-[13px] text-[var(--mw-ink-muted)] line-clamp-2">{c.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>
    </StudentShell>
  );
}
