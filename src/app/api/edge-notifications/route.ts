import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  selectEligibleEdgeNotifications,
  type RawNotificationCandidate,
} from "@/lib/notifications/eligibility";

export const dynamic = "force-dynamic";

const PRIVATE_NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
  "Vary": "Cookie",
};

/**
 * Personalized server-filtered Edge Notifications feed.
 * Never caches across users, never exposes unpublished/expired/ineligible notifications,
 * and gracefully returns an empty array if the service is temporarily unavailable.
 */
export async function GET() {
  try {
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      return NextResponse.json({ ok: true, data: { items: [], authenticated: false } }, { headers: PRIVATE_NO_STORE });
    }

    // Determine authenticated user via SSR cookies (never trusts client headers)
    const ssr = await createServerSupabaseClient();
    let userId: string | null = null;
    if (ssr) {
      const { data: authData } = await ssr.auth.getUser();
      userId = authData.user?.id ?? null;
    }

    const { data: rows, error } = await adminDb
      .from("edge_notifications")
      .select(
        "id, version, category, title, description, action_type, action_label, action_url, course_id, coupon_id, audience, priority, status, starts_at, expires_at, published_at, course:courses(id, slug, status), coupon:coupons(id, code, active, starts_at, expires_at, global_limit, global_used)"
      )
      .in("status", ["published", "scheduled"])
      .order("priority", { ascending: true })
      .order("published_at", { ascending: false })
      .limit(50);

    if (error || !rows) {
      return NextResponse.json({ ok: true, data: { items: [], authenticated: Boolean(userId) } }, { headers: PRIVATE_NO_STORE });
    }

    const enrolledCourseIds = new Set<string>();
    const completedCourseIds = new Set<string>();
    const readKeys = new Set<string>();
    let hasAnyPurchase = false;

    if (userId) {
      const [enrRes, ordRes, readsRes] = await Promise.all([
        adminDb
          .from("enrollments")
          .select("completed_at, course_version:course_versions(course_id)")
          .eq("user_id", userId),
        adminDb
          .from("orders")
          .select("id")
          .eq("user_id", userId)
          .eq("status", "captured")
          .limit(1),
        adminDb
          .from("edge_notification_reads")
          .select("notification_id, notification_version")
          .eq("user_id", userId),
      ]);

      hasAnyPurchase = (ordRes.data?.length ?? 0) > 0;

      for (const e of enrRes.data ?? []) {
        const cv = Array.isArray(e.course_version) ? e.course_version[0] : e.course_version;
        const cId = cv && typeof cv === "object" && "course_id" in cv ? String(cv.course_id) : null;
        if (!cId) continue;
        enrolledCourseIds.add(cId);
        if (e.completed_at) completedCourseIds.add(cId);
      }

      for (const r of readsRes.data ?? []) {
        readKeys.add(`${String(r.notification_id)}:v${Number(r.notification_version)}`);
      }
    }

    const candidates: RawNotificationCandidate[] = rows.map((r) => {
      const course = Array.isArray(r.course) ? r.course[0] : r.course;
      const coupon = Array.isArray(r.coupon) ? r.coupon[0] : r.coupon;
      return {
        id: String(r.id),
        version: Number(r.version ?? 1),
        category: String(r.category) as RawNotificationCandidate["category"],
        title: String(r.title),
        description: String(r.description),
        action_type: String(r.action_type) as RawNotificationCandidate["action_type"],
        action_label: r.action_label ? String(r.action_label) : null,
        action_url: r.action_url ? String(r.action_url) : null,
        course_id: r.course_id ? String(r.course_id) : null,
        coupon_id: r.coupon_id ? String(r.coupon_id) : null,
        audience: String(r.audience) as RawNotificationCandidate["audience"],
        priority: Number(r.priority ?? 10),
        status: String(r.status),
        starts_at: r.starts_at ? String(r.starts_at) : null,
        expires_at: r.expires_at ? String(r.expires_at) : null,
        published_at: r.published_at ? String(r.published_at) : null,
        course: course
          ? { id: String(course.id), slug: String(course.slug), status: String(course.status) }
          : null,
        coupon: coupon
          ? {
              id: String(coupon.id),
              code: String(coupon.code),
              active: Boolean(coupon.active),
              starts_at: coupon.starts_at ? String(coupon.starts_at) : null,
              expires_at: coupon.expires_at ? String(coupon.expires_at) : null,
              global_limit: coupon.global_limit !== null ? Number(coupon.global_limit) : null,
              global_used: Number(coupon.global_used ?? 0),
            }
          : null,
      };
    });

    const items = selectEligibleEdgeNotifications(candidates, {
      now: new Date(),
      userId,
      enrolledCourseIds,
      completedCourseIds,
      hasAnyPurchase,
      readKeys,
    });

    // Compute nearest scheduling/expiry boundary so client can refresh automatically
    let nextBoundaryIso: string | null = null;
    const nowMs = Date.now();
    let soonestMs = Infinity;
    for (const c of candidates) {
      for (const ts of [c.starts_at, c.expires_at, c.coupon?.starts_at ?? null, c.coupon?.expires_at ?? null]) {
        if (!ts) continue;
        const ms = new Date(ts).getTime();
        if (ms > nowMs && ms < soonestMs) {
          soonestMs = ms;
          nextBoundaryIso = ts;
        }
      }
    }

    return NextResponse.json(
      { ok: true, data: { items, authenticated: Boolean(userId), nextBoundaryIso } },
      { headers: PRIVATE_NO_STORE }
    );
  } catch {
    return NextResponse.json(
      { ok: true, data: { items: [], authenticated: false, nextBoundaryIso: null } },
      { headers: PRIVATE_NO_STORE }
    );
  }
}
