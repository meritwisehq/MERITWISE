import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { edgeNotificationBaseSchema, edgeNotificationSchema } from "@/lib/notifications/validation";
import type {
  EdgeNotificationAnalyticsSummary,
  EdgeNotificationCategory,
} from "@/lib/notifications/types";

const ADMIN_NOTIF_ROLES = ["super_admin", "admin", "editor"] as const;

const patchSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["update", "publish", "pause", "archive", "duplicate"]).optional().default("update"),
  bump_version: z.boolean().optional(),
  data: edgeNotificationBaseSchema.partial().optional(),
});

const deleteSchema = z.object({
  id: z.string().uuid(),
});

async function buildAnalyticsSummary(
  adminDb: NonNullable<ReturnType<typeof createAdminSupabaseClient>>,
  notifications: Array<{ id: string; title: string; category: string; status: string }>
): Promise<EdgeNotificationAnalyticsSummary> {
  const activeCount = notifications.filter((n) => n.status === "published").length;
  const scheduledCount = notifications.filter((n) => n.status === "scheduled").length;

  const { data: events } = await adminDb
    .from("edge_notification_events")
    .select("notification_id, event_type, session_bucket, created_at")
    .order("created_at", { ascending: false })
    .limit(5000);

  const byId = new Map<string, { title: string; category: EdgeNotificationCategory; opens: number; clicks: number; copies: number }>();
  const byCat = new Map<EdgeNotificationCategory, { opens: number; clicks: number; copies: number }>([
    ["offer", { opens: 0, clicks: 0, copies: 0 }],
    ["course", { opens: 0, clicks: 0, copies: 0 }],
    ["announcement", { opens: 0, clicks: 0, copies: 0 }],
  ]);
  const dailyMap = new Map<string, { opens: number; clicks: number }>();

  for (const n of notifications) {
    byId.set(n.id, {
      title: n.title,
      category: n.category as EdgeNotificationCategory,
      opens: 0,
      clicks: 0,
      copies: 0,
    });
  }

  let totalImpressions = 0;
  let totalOpens = 0;
  let totalClicks = 0;
  let totalCouponCopies = 0;

  for (const ev of events ?? []) {
    const nId = String(ev.notification_id);
    const kind = String(ev.event_type);
    const day = String(ev.session_bucket || String(ev.created_at).slice(0, 10));
    const entry = byId.get(nId);
    const cat = entry ? byCat.get(entry.category) : undefined;
    const dayEntry = dailyMap.get(day) ?? { opens: 0, clicks: 0 };

    if (kind === "impression") totalImpressions++;
    if (kind === "open") {
      totalOpens++;
      if (entry) entry.opens++;
      if (cat) cat.opens++;
      dayEntry.opens++;
    }
    if (kind === "click") {
      totalClicks++;
      if (entry) entry.clicks++;
      if (cat) cat.clicks++;
      dayEntry.clicks++;
    }
    if (kind === "coupon_copy") {
      totalCouponCopies++;
      if (entry) entry.copies++;
      if (cat) cat.copies++;
    }
    dailyMap.set(day, dayEntry);
  }

  const ctrPercent =
    totalOpens > 0 ? Number(((totalClicks + totalCouponCopies) / totalOpens * 100).toFixed(1)) : 0;

  const topNotifications = Array.from(byId.entries())
    .map(([id, v]) => ({ id, ...v }))
    .filter((v) => v.opens + v.clicks + v.copies > 0)
    .sort((a, b) => b.opens + b.clicks + b.copies - (a.opens + a.clicks + a.copies))
    .slice(0, 6);

  const dailyEngagement = Array.from(dailyMap.entries())
    .map(([date, v]) => ({ date, ...v }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  return {
    activeCount,
    scheduledCount,
    totalImpressions,
    totalOpens,
    totalClicks,
    totalCouponCopies,
    ctrPercent,
    byCategory: Array.from(byCat.entries()).map(([category, v]) => ({ category, ...v })),
    topNotifications,
    dailyEngagement,
  };
}

export async function GET() {
  try {
    await requireStaffSession(ADMIN_NOTIF_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const [notifRes, couponsRes, coursesRes] = await Promise.all([
      adminDb
        .from("edge_notifications")
        .select("*, course:courses(id, title, slug, status), coupon:coupons(id, code, active, expires_at)")
        .order("priority", { ascending: true })
        .order("updated_at", { ascending: false }),
      adminDb
        .from("coupons")
        .select("id, code, discount_type, value, active, expires_at")
        .order("created_at", { ascending: false }),
      adminDb
        .from("courses")
        .select("id, title, slug, status")
        .order("display_order", { ascending: true }),
    ]);

    if (notifRes.error) {
      throw new AppError("INTERNAL_ERROR", notifRes.error.message, 500);
    }

    const notifications = (notifRes.data ?? []).map((r) => {
      const course = Array.isArray(r.course) ? r.course[0] : r.course;
      const coupon = Array.isArray(r.coupon) ? r.coupon[0] : r.coupon;
      return {
        ...r,
        coupon_code: coupon ? String(coupon.code) : null,
        course_title: course ? String(course.title) : null,
        course_slug: course ? String(course.slug) : null,
      };
    });

    const analytics = await buildAnalyticsSummary(
      adminDb,
      notifications.map((n) => ({
        id: String(n.id),
        title: String(n.title),
        category: String(n.category),
        status: String(n.status),
      }))
    );

    return apiSuccess({
      notifications,
      coupons: couponsRes.data ?? [],
      courses: coursesRes.data ?? [],
      analytics,
    });
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, userId } = await requireStaffSession(ADMIN_NOTIF_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = edgeNotificationSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid notification fields.",
        400
      );
    }

    const payload = parsed.data;

    // Verify coupon exists & is active if publishing an offer
    if (payload.category === "offer" && payload.status === "published" && payload.coupon_id) {
      const { data: coupon } = await adminDb
        .from("coupons")
        .select("id, active, expires_at")
        .eq("id", payload.coupon_id)
        .maybeSingle();
      if (!coupon || !coupon.active) {
        throw new AppError("VALIDATION_ERROR", "Linked coupon must exist and be active before publishing.", 400);
      }
      if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now()) {
        throw new AppError("VALIDATION_ERROR", "Linked coupon has already expired.", 400);
      }
    }

    const { data, error } = await adminDb
      .from("edge_notifications")
      .insert({
        ...payload,
        starts_at: payload.starts_at ?? null,
        expires_at: payload.expires_at ?? null,
        action_label: payload.action_label || null,
        action_url: payload.action_url || null,
        course_id: payload.course_id || null,
        coupon_id: payload.coupon_id || null,
        published_at: payload.status === "published" ? new Date().toISOString() : null,
        created_by: userId,
        updated_by: userId,
      })
      .select("*")
      .single();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, "edge_notification.created", "edge_notifications", String(data.id), {
      category: payload.category,
      status: payload.status,
    });
    return apiSuccess(data, 201);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, userId } = await requireStaffSession(ADMIN_NOTIF_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = patchSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid notification update.",
        400
      );
    }

    const { id, action, bump_version, data: updates } = parsed.data;
    const { data: existing } = await adminDb
      .from("edge_notifications")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!existing) throw new AppError("NOT_FOUND", "Notification not found.", 404);

    if (action === "duplicate") {
      const { data: copy, error } = await adminDb
        .from("edge_notifications")
        .insert({
          internal_name: `${existing.internal_name} (copy)`.slice(0, 80),
          category: existing.category,
          title: existing.title,
          description: existing.description,
          action_type: existing.action_type,
          action_label: existing.action_label,
          action_url: existing.action_url,
          course_id: existing.course_id,
          coupon_id: existing.coupon_id,
          audience: existing.audience,
          priority: existing.priority,
          status: "draft",
          starts_at: null,
          expires_at: existing.expires_at,
          version: 1,
          created_by: userId,
          updated_by: userId,
        })
        .select("*")
        .single();
      if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
      await logStaffAudit(supabase, "edge_notification.duplicated", "edge_notifications", String(copy.id), {
        sourceId: id,
      });
      return apiSuccess(copy, 201);
    }

    const nextFields: Record<string, unknown> = {
      ...(updates ?? {}),
      updated_by: userId,
      updated_at: new Date().toISOString(),
    };

    if (action === "publish") {
      nextFields.status = "published";
      nextFields.published_at = new Date().toISOString();
    } else if (action === "pause") {
      nextFields.status = "paused";
    } else if (action === "archive") {
      nextFields.status = "archived";
    }

    const nextStatus = String(nextFields.status ?? existing.status);
    const nextCategory = String(nextFields.category ?? existing.category);
    const nextCouponId = (nextFields.coupon_id !== undefined ? nextFields.coupon_id : existing.coupon_id) as string | null;

    if (nextCategory === "offer" && nextStatus === "published") {
      if (!nextCouponId) {
        throw new AppError("VALIDATION_ERROR", "Published offer notifications require a linked live coupon.", 400);
      }
      const { data: coupon } = await adminDb
        .from("coupons")
        .select("id, active, expires_at")
        .eq("id", nextCouponId)
        .maybeSingle();
      if (!coupon || !coupon.active) {
        throw new AppError("VALIDATION_ERROR", "Linked coupon is inactive or missing.", 400);
      }
      if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now()) {
        throw new AppError("VALIDATION_ERROR", "Linked coupon has expired.", 400);
      }
    }

    // Bump version on material content updates so learners see it as unread again
    const materialChanged =
      bump_version ||
      (updates?.title !== undefined && updates.title !== existing.title) ||
      (updates?.description !== undefined && updates.description !== existing.description) ||
      (updates?.coupon_id !== undefined && updates.coupon_id !== existing.coupon_id);
    if (materialChanged) {
      nextFields.version = Number(existing.version ?? 1) + 1;
    }

    const { data: updated, error } = await adminDb
      .from("edge_notifications")
      .update(nextFields)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, `edge_notification.${action}`, "edge_notifications", id, {
      status: updated.status,
      version: updated.version,
    });
    return apiSuccess(updated);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const { supabase } = await requireStaffSession(ADMIN_NOTIF_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = deleteSchema.safeParse(await request.json());
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid notification ID.", 400);

    const { error } = await adminDb.from("edge_notifications").delete().eq("id", parsed.data.id);
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    await logStaffAudit(supabase, "edge_notification.deleted", "edge_notifications", parsed.data.id, {});
    return apiSuccess({ deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
