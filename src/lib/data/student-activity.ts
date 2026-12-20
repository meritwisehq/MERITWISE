import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { getPublishedCourses } from "@/lib/data/catalogue-source";
import { type ActivityDayRecord, computeStreaks } from "@/lib/domain/progress";

export interface StudentProfileData {
  id: string;
  email: string | null;
  displayName: string;
  certificateName: string;
  handle: string;
  college: string;
  city: string;
  state: string;
  dailyGoalMinutes: 15 | 30 | 60;
  passportPublic: boolean;
  leaderboardOptIn: boolean;
}

export interface StudentHistoryEvent {
  id: string;
  type: "enrollment" | "payment" | "lesson_completed" | "assessment" | "certificate";
  title: string;
  detail: string;
  timestamp: string;
  href?: string;
}

export async function getStudentProfile(): Promise<StudentProfileData | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createServerSupabaseClient();
  const fallbackName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";

  if (!supabase) {
    return {
      id: user.id,
      email: user.email ?? null,
      displayName: fallbackName,
      certificateName: fallbackName,
      handle: "",
      college: "",
      city: "",
      state: "",
      dailyGoalMinutes: 30,
      passportPublic: false,
      leaderboardOptIn: false,
    };
  }

  const { data } = await supabase
    .from("profiles")
    .select(
      "id, display_name, certificate_name, handle, college, city, state, daily_goal_minutes, passport_public, leaderboard_opt_in"
    )
    .eq("id", user.id)
    .maybeSingle();

  const rawGoal = Number(data?.daily_goal_minutes ?? 30);
  const dailyGoalMinutes: 15 | 30 | 60 =
    rawGoal === 15 || rawGoal === 60 ? rawGoal : 30;

  return {
    id: user.id,
    email: user.email ?? null,
    displayName: data?.display_name ? String(data.display_name) : fallbackName,
    certificateName: data?.certificate_name ? String(data.certificate_name) : "",
    handle: data?.handle ? String(data.handle) : "",
    college: data?.college ? String(data.college) : "",
    city: data?.city ? String(data.city) : "",
    state: data?.state ? String(data.state) : "",
    dailyGoalMinutes,
    passportPublic: Boolean(data?.passport_public),
    leaderboardOptIn: Boolean(data?.leaderboard_opt_in),
  };
}

export async function getStudentDailyActivity(): Promise<{
  records: ActivityDayRecord[];
  currentStreak: number;
  bestStreak: number;
  activeDays: number;
  totalCompletedLessons: number;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { records: [], currentStreak: 0, bestStreak: 0, activeDays: 0, totalCompletedLessons: 0 };
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { records: [], currentStreak: 0, bestStreak: 0, activeDays: 0, totalCompletedLessons: 0 };
  }

  const { data } = await supabase
    .from("daily_activity")
    .select(
      "activity_day_ist, lessons_completed, assessments_passed, observed_seconds, courses_accessed"
    )
    .eq("user_id", user.id)
    .order("activity_day_ist", { ascending: true });

  const records: ActivityDayRecord[] = (data ?? []).map((row) => ({
    dayKey: String(row.activity_day_ist),
    lessonsCompleted: Number(row.lessons_completed ?? 0),
    assessmentsPassed: Number(row.assessments_passed ?? 0),
    observedSeconds: Number(row.observed_seconds ?? 0),
    coursesAccessed: Array.isArray(row.courses_accessed)
      ? row.courses_accessed.map(String)
      : [],
  }));

  const stats = computeStreaks(records);
  return {
    records,
    currentStreak: stats.currentStreak,
    bestStreak: stats.bestStreak,
    activeDays: stats.activeDays,
    totalCompletedLessons: stats.totalCompletedLessons,
  };
}

export async function getStudentHistory(): Promise<StudentHistoryEvent[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const [enrRes, ordRes, progRes, attRes, certRes, coursesRes] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id, course_id, enrolled_at, completed_at")
      .eq("user_id", user.id)
      .order("enrolled_at", { ascending: false })
      .limit(50),
    supabase
      .from("orders")
      .select("id, order_number, status, payable_amount_paise, course_version_id, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("lesson_progress")
      .select("id, lesson_id, completed_at")
      .eq("user_id", user.id)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false })
      .limit(50),
    supabase
      .from("assessment_attempts")
      .select("id, course_version_id, status, score_percent, passed, started_at, submitted_at")
      .eq("user_id", user.id)
      .order("started_at", { ascending: false })
      .limit(50),
    supabase
      .from("credentials")
      .select("id, public_code, course_title, status, issued_at")
      .eq("user_id", user.id)
      .order("issued_at", { ascending: false })
      .limit(50),
    getPublishedCourses(),
  ]);

  const courseById = new Map(coursesRes.courses.map((c) => [c.id, c]));
  const events: StudentHistoryEvent[] = [];

  for (const enr of enrRes.data ?? []) {
    const course = courseById.get(String(enr.course_id));
    events.push({
      id: `enr-${enr.id}`,
      type: "enrollment",
      title: `Enrolled in ${course?.title ?? "Course"}`,
      detail: enr.completed_at ? "Course completed" : "Active enrollment",
      timestamp: String(enr.enrolled_at),
      href: course ? `/course/${course.slug}` : "/my-learning",
    });
  }

  for (const ord of ordRes.data ?? []) {
    events.push({
      id: `ord-${ord.id}`,
      type: "payment",
      title: `Order ${ord.order_number} — ${String(ord.status).replace("_", " ")}`,
      detail: `₹${(Number(ord.payable_amount_paise) / 100).toLocaleString("en-IN")}`,
      timestamp: String(ord.created_at),
      href: "/purchases",
    });
  }

  const lessonIds = Array.from(new Set((progRes.data ?? []).map((p) => String(p.lesson_id))));
  let lessonTitleById = new Map<string, string>();
  if (lessonIds.length > 0) {
    const { data: lessons } = await supabase
      .from("lessons")
      .select("id, title")
      .in("id", lessonIds);
    lessonTitleById = new Map((lessons ?? []).map((l) => [String(l.id), String(l.title)]));
  }

  for (const p of progRes.data ?? []) {
    if (!p.completed_at) continue;
    events.push({
      id: `lp-${p.id}`,
      type: "lesson_completed",
      title: `Completed lesson: ${lessonTitleById.get(String(p.lesson_id)) ?? "Lesson"}`,
      detail: "Verified completion",
      timestamp: String(p.completed_at),
    });
  }

  for (const att of attRes.data ?? []) {
    const score = att.score_percent !== null ? `${Number(att.score_percent).toFixed(0)}%` : "In progress";
    events.push({
      id: `att-${att.id}`,
      type: "assessment",
      title: att.passed === true ? "Assessment passed" : att.passed === false ? "Assessment attempted" : "Assessment started",
      detail: `Score: ${score}`,
      timestamp: String(att.submitted_at ?? att.started_at),
      href: "/assessments",
    });
  }

  for (const cert of certRes.data ?? []) {
    events.push({
      id: `cert-${cert.id}`,
      type: "certificate",
      title: `Certificate issued: ${cert.course_title}`,
      detail: `Credential ID: ${cert.public_code}`,
      timestamp: String(cert.issued_at),
      href: `/verify/${cert.public_code}`,
    });
  }

  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return events;
}
