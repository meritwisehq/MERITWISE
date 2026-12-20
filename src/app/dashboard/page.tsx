import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { ActivityGrid } from "@/components/glass/ActivityGrid";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { getPublishedCourses } from "@/lib/data/catalogue-source";
import { getStudentDailyActivity, getStudentProfile } from "@/lib/data/student-activity";
import { formatDuration, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Student Dashboard" };

function getISTGreeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Kolkata",
    }).format(new Date())
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const [{ courses }, activity, profile] = await Promise.all([
    getPublishedCourses(),
    getStudentDailyActivity(),
    getStudentProfile(),
  ]);
  const displayName = profile?.displayName || (typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "");
  const firstName = displayName ? displayName.split(/\s+/)[0] : null;
  const greeting = firstName ? `${getISTGreeting()}, ${firstName}.` : `${getISTGreeting()}.`;

  let enrolledCount = 0;
  let certificatesCount = 0;
  let activeCourse = courses[0] ?? null;
  let activeIsEnrolled = false;

  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const [enrRes, certRes] = await Promise.all([
        supabase
          .from("enrollments")
          .select("id, course_id, enrolled_at")
          .eq("user_id", user.id)
          .eq("access_status", "active")
          .order("enrolled_at", { ascending: false }),
        supabase
          .from("credentials")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("status", "issued"),
      ]);

      const enrollments = enrRes.data ?? [];
      enrolledCount = enrollments.length;
      certificatesCount = certRes.count ?? 0;

      const firstEnrollment = enrollments[0];
      if (firstEnrollment) {
        const latestCourse = courses.find((c) => c.id === String(firstEnrollment.course_id));
        if (latestCourse) {
          activeCourse = latestCourse;
          activeIsEnrolled = true;
        }
      }
    }
  }

  const activeFirstLesson = activeCourse?.modules[0]?.lessons[0] ?? null;

  return (
    <StudentShell
      title={greeting}
      subtitle={
        user
          ? "Pick up where you left off. Your enrolled courses, notes, and credentials stay synced."
          : "Browse course overviews anytime. Sign in with Google to enroll, track cross-device progress, and earn verifiable credentials."
      }
    >
      {/* Single prominent focal action — no repetitive stat card row */}
      {!user ? (
        <section className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-[520px]">
            <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
              Save your learning rhythm
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)]">
              Sign in with Google to enroll in a course, access protected lessons and resources,
              keep private notes, and unlock your final assessment and verified certificate.
            </p>
          </div>
          <Link
            href="/login?next=/dashboard"
            className="min-h-[48px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 shrink-0 hover:opacity-90 transition-opacity"
          >
            Continue with Google <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      ) : activeCourse ? (
        <section className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[var(--mw-bg-alt)] relative aspect-[16/9] md:aspect-auto">
            {activeCourse.coverImage && (
              <img
                src={activeCourse.coverImage}
                alt={activeCourse.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <span className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                {activeIsEnrolled ? "Enrolled" : "Featured course"} · {activeCourse.categoryName}
              </span>
              <h2 className="text-[24px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                {activeCourse.title}
              </h2>
              <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
                {activeCourse.shortDescription ?? activeCourse.subtitle}
              </p>
            </div>
            <div className="space-y-4">
              {activeCourse.totalDurationSeconds > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px] text-[var(--mw-ink-subtle)] tabular">
                    <span>{activeIsEnrolled ? "Active enrollment" : "Self-paced"}</span>
                    <span>{formatDuration(activeCourse.totalDurationSeconds)} total</span>
                  </div>
                  <div className="h-[4px] w-full rounded-full bg-[var(--mw-border)] overflow-hidden">
                    <div className="h-full w-0 mw-gold-fill rounded-full" />
                  </div>
                </div>
              )}
              <Link
                href={
                  activeIsEnrolled && activeFirstLesson
                    ? `/learn/${activeCourse.slug}/${activeFirstLesson.id}`
                    : `/course/${activeCourse.slug}`
                }
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium hover:opacity-90 transition-opacity"
              >
                {activeIsEnrolled
                  ? activeFirstLesson
                    ? "Continue learning"
                    : "Open enrolled course"
                  : "View course"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Minimal tabular summary strip — real database counts */}
      <div className="grid grid-cols-3 gap-6 py-6 border-y border-[var(--mw-border)]">
        <div>
          <p className="text-[13px] text-[var(--mw-ink-subtle)]">Active courses</p>
          <p className="mt-1 text-[28px] font-medium tabular tracking-[-0.03em] text-[var(--mw-ink)]">
            {enrolledCount}
          </p>
        </div>
        <div>
          <p className="text-[13px] text-[var(--mw-ink-subtle)]">Current streak</p>
          <p className="mt-1 text-[28px] font-medium tabular tracking-[-0.03em] text-[var(--mw-ink)]">
            {activity.currentStreak} {activity.currentStreak === 1 ? "day" : "days"}
          </p>
        </div>
        <div>
          <p className="text-[13px] text-[var(--mw-ink-subtle)]">Certificates</p>
          <p className="mt-1 text-[28px] font-medium tabular tracking-[-0.03em] text-[var(--mw-ink)]">
            {certificatesCount}
          </p>
        </div>
      </div>

      {/* Golden learning activity calendar — synced from public.daily_activity */}
      <ActivityGrid records={activity.records} />

      {/* Continue exploring */}
      <section className="space-y-6 pt-2">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
            {enrolledCount > 0 ? "Your catalogue" : "Explore courses"}
          </h2>
          <Link
            href="/courses"
            className="mw-link-underline text-[14px] font-medium text-[var(--mw-ink)]"
          >
            All courses
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {courses.slice(0, 2).map((c) => (
            <Link key={c.id} href={`/course/${c.slug}`} className="group block space-y-3.5">
              <div className="aspect-[16/9] overflow-hidden rounded-[12px] bg-[var(--mw-bg-alt)]">
                {c.coverImage && (
                  <img
                    src={c.coverImage}
                    alt={c.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">{c.categoryName}</p>
                <h3 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                  {c.title}
                </h3>
                <p className="text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
                  {c.sellingPricePaise !== null ? formatINR(c.sellingPricePaise) : "Pricing TBA"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StudentShell>
  );
}
