import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const ANALYTICS_ROLES = [
  "super_admin",
  "admin",
  "finance",
  "course_manager",
  "analytics_viewer",
] as const;

/**
 * GET /api/admin/analytics
 * Returns real live aggregates across courses, learners, enrollments, orders,
 * assessments, credentials, and support tickets. Zero fabricated values.
 */
export async function GET() {
  try {
    await requireStaffSession(ANALYTICS_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Analytics service unavailable.", 503);
    }

    const [
      coursesRes,
      profilesRes,
      enrollmentsRes,
      ordersRes,
      attemptsRes,
      credentialsRes,
      ticketsRes,
    ] = await Promise.all([
      adminDb.from("courses").select("id, title, status"),
      adminDb.from("profiles").select("id, state"),
      adminDb.from("enrollments").select("id, access_status, completed_at"),
      adminDb.from("orders").select("id, status, payable_amount_paise, coupon_code, created_at"),
      adminDb.from("assessment_attempts").select("id, status, passed, score_percent"),
      adminDb.from("credentials").select("id, status"),
      adminDb.from("support_tickets").select("id, status"),
    ]);

    const courses = coursesRes.data ?? [];
    const profiles = profilesRes.data ?? [];
    const enrollments = enrollmentsRes.data ?? [];
    const orders = ordersRes.data ?? [];
    const attempts = attemptsRes.data ?? [];
    const credentials = credentialsRes.data ?? [];
    const tickets = ticketsRes.data ?? [];

    const publishedCourses = courses.filter((c) => c.status === "published").length;
    const activeEnrollments = enrollments.filter((e) => e.access_status === "active").length;
    const completedEnrollments = enrollments.filter((e) => Boolean(e.completed_at)).length;

    const capturedOrders = orders.filter((o) => o.status === "captured");
    const grossRevenuePaise = capturedOrders.reduce(
      (sum, o) => sum + Number(o.payable_amount_paise ?? 0),
      0
    );
    const avgOrderPaise =
      capturedOrders.length > 0 ? Math.round(grossRevenuePaise / capturedOrders.length) : 0;
    const couponOrders = capturedOrders.filter((o) => Boolean(o.coupon_code)).length;

    const submittedAttempts = attempts.filter((a) => a.status === "submitted");
    const passedAttempts = submittedAttempts.filter((a) => a.passed === true);
    const passRate =
      submittedAttempts.length > 0
        ? Math.round((passedAttempts.length / submittedAttempts.length) * 1000) / 10
        : null;

    const issuedCredentials = credentials.filter((c) => c.status === "issued").length;
    const revokedCredentials = credentials.filter((c) => c.status === "revoked").length;

    const openTickets = tickets.filter((t) =>
      ["open", "in_progress", "waiting"].includes(String(t.status))
    ).length;
    const resolvedTickets = tickets.filter((t) =>
      ["resolved", "closed"].includes(String(t.status))
    ).length;

    const stateCounts = new Map<string, number>();
    for (const p of profiles) {
      const key = p.state && String(p.state).trim() ? String(p.state).trim() : "Unspecified";
      stateCounts.set(key, (stateCounts.get(key) ?? 0) + 1);
    }

    return apiSuccess({
      refreshedAt: new Date().toISOString(),
      totals: {
        totalCourses: courses.length,
        publishedCourses,
        learners: profiles.length,
        enrollments: enrollments.length,
        activeEnrollments,
        completedEnrollments,
        orders: orders.length,
        capturedOrders: capturedOrders.length,
        grossRevenuePaise,
        avgOrderPaise,
        couponOrders,
        attempts: attempts.length,
        submittedAttempts: submittedAttempts.length,
        passedAttempts: passedAttempts.length,
        passRate,
        issuedCredentials,
        revokedCredentials,
        openTickets,
        resolvedTickets,
      },
      geography: Array.from(stateCounts.entries())
        .map(([state, count]) => ({ state, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 12),
      funnel: [
        { stage: "Registered learners", count: profiles.length },
        { stage: "Checkout orders created", count: orders.length },
        { stage: "Successful payments", count: capturedOrders.length },
        { stage: "Active enrollments", count: activeEnrollments },
        { stage: "Courses completed", count: completedEnrollments },
        { stage: "Assessments attempted", count: attempts.length },
        { stage: "Assessments passed", count: passedAttempts.length },
        { stage: "Certificates issued", count: issuedCredentials },
      ],
    });
  } catch (err) {
    return apiError(err);
  }
}
