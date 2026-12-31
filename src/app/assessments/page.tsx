import React from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { getPublishedCourses } from "@/lib/data/catalogue-source";

export const dynamic = "force-dynamic";
export const metadata = { title: "Assessments" };

export default async function AssessmentsPage() {
  const user = await getCurrentUser();
  let attempts: Array<{
    id: string;
    courseTitle: string;
    status: string;
    scorePercent: number | null;
    passed: boolean | null;
    startedAt: string;
  }> = [];
  let eligibleCourses: Array<{ slug: string; title: string; completed: boolean }> = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    const { courses } = await getPublishedCourses();
    const courseById = new Map(courses.map((c) => [c.id, c]));

    if (supabase) {
      const [attRes, enrRes] = await Promise.all([
        supabase
          .from("assessment_attempts")
          .select("id, course_version_id, status, score_percent, passed, started_at")
          .eq("user_id", user.id)
          .order("started_at", { ascending: false })
          .limit(30),
        supabase
          .from("enrollments")
          .select("course_id, completed_at")
          .eq("user_id", user.id)
          .eq("access_status", "active"),
      ]);

      const cvIds = Array.from(new Set((attRes.data ?? []).map((a) => String(a.course_version_id))));
      const cvRes = cvIds.length
        ? await supabase.from("course_versions").select("id, course_id").in("id", cvIds)
        : { data: [] };
      const courseIdByCv = new Map((cvRes.data ?? []).map((v) => [String(v.id), String(v.course_id)]));

      attempts = (attRes.data ?? []).map((a) => {
        const cid = courseIdByCv.get(String(a.course_version_id));
        const course = cid ? courseById.get(cid) : undefined;
        return {
          id: String(a.id),
          courseTitle: course?.title ?? "Course Assessment",
          status: String(a.status),
          scorePercent: a.score_percent !== null ? Number(a.score_percent) : null,
          passed: a.passed === null ? null : Boolean(a.passed),
          startedAt: String(a.started_at),
        };
      });

      eligibleCourses = (enrRes.data ?? [])
        .map((e) => {
          const c = courseById.get(String(e.course_id));
          if (!c) return null;
          return { slug: c.slug, title: c.title, completed: Boolean(e.completed_at) };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }
  }

  return (
    <StudentShell
      title="Assessments"
      subtitle="Eligible final assessments, active attempts, cooldown timers, and past results. Included with your course enrollment."
    >
      {!user ? (
        <EmptyState
          title="Sign in to view assessments"
          description="Track your eligible final assessments, active sessions, cooldown windows, and past scores."
          actionLabel="Continue with Google"
          actionHref="/login?next=/assessments"
        />
      ) : (
        <div className="space-y-8">
          {eligibleCourses.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[17px] font-medium text-[var(--mw-ink)]">
                Enrolled courses
              </h2>
              <div className="space-y-3">
                {eligibleCourses.map((c) => (
                  <div
                    key={c.slug}
                    className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <ClipboardCheck className="w-4 h-4 text-[var(--mw-gold)] mt-1 shrink-0" />
                      <div>
                        <p className="text-[15px] font-medium text-[var(--mw-ink)]">{c.title}</p>
                        <p className="text-[13px] text-[var(--mw-ink-muted)]">
                          {c.completed
                            ? "All required lessons completed — eligible to attempt final assessment."
                            : "Complete required lessons to unlock the final assessment."}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={c.completed ? `/assessments/${c.slug}/instructions` : `/course/${c.slug}`}
                      className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium shrink-0"
                    >
                      {c.completed ? "Assessment instructions" : "Open course"}
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-[17px] font-medium text-[var(--mw-ink)]">Attempt history</h2>
            {attempts.length === 0 ? (
              <EmptyState
                title="No assessment attempts yet"
                description="Default rules: 25 questions, 30 minutes, 70% to pass, and free reassessment after a 30-minute cooldown."
                actionLabel="Explore courses"
                actionHref="/courses"
              />
            ) : (
              <div className="divide-y divide-[var(--mw-border)] rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
                {attempts.map((a) => (
                  <Link
                    key={a.id}
                    href={a.status === "submitted" ? `/results/${a.id}` : `/attempt/${a.id}`}
                    className="p-5 flex items-center justify-between gap-4 hover:bg-[var(--mw-surface-muted)]/60 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[15px] font-medium text-[var(--mw-ink)]">{a.courseTitle}</p>
                      <p className="text-[13px] text-[var(--mw-ink-muted)] capitalize">
                        {a.status.replace("_", " ")} ·{" "}
                        {new Intl.DateTimeFormat("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(a.startedAt))}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-[14px] font-medium tabular">
                      {a.passed && <CheckCircle2 className="w-4 h-4 text-[var(--mw-success)]" />}
                      <span>
                        {a.scorePercent !== null ? `${a.scorePercent.toFixed(1)}%` : "Resume"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </StudentShell>
  );
}
