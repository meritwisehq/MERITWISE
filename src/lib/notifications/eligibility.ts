import {
  CATEGORY_LABELS,
  type EdgeNotificationAudience,
  type EdgeNotificationCategory,
  type EdgeNotificationPublicItem,
} from "./types";
import { isSafeInternalActionPath } from "./validation";

export interface RawNotificationCandidate {
  id: string;
  version: number;
  category: EdgeNotificationCategory;
  title: string;
  description: string;
  action_type: "none" | "link" | "copy_coupon";
  action_label: string | null;
  action_url: string | null;
  course_id: string | null;
  coupon_id: string | null;
  audience: EdgeNotificationAudience;
  priority: number;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
  published_at: string | null;
  course?: { id: string; slug: string; status: string } | null;
  coupon?: {
    id: string;
    code: string;
    active: boolean;
    starts_at: string | null;
    expires_at: string | null;
    global_limit: number | null;
    global_used: number;
  } | null;
}

export interface ViewerEligibilityContext {
  now: Date;
  userId: string | null;
  enrolledCourseIds: Set<string>;
  completedCourseIds: Set<string>;
  hasAnyPurchase: boolean;
  readKeys: Set<string>; // `${notificationId}:v${version}`
}

export function isWithinWindow(
  startsAt: string | null,
  expiresAt: string | null,
  nowMs: number
): boolean {
  if (startsAt) {
    const s = new Date(startsAt).getTime();
    if (!Number.isFinite(s) || nowMs < s) return false;
  }
  if (expiresAt) {
    const e = new Date(expiresAt).getTime();
    if (!Number.isFinite(e) || nowMs >= e) return false;
  }
  return true;
}

export function isCouponCurrentlyLive(
  coupon: RawNotificationCandidate["coupon"],
  nowMs: number
): boolean {
  if (!coupon || !coupon.active) return false;
  if (!isWithinWindow(coupon.starts_at, coupon.expires_at, nowMs)) return false;
  if (coupon.global_limit !== null && coupon.global_used >= coupon.global_limit) return false;
  return true;
}

export function matchesAudience(
  item: RawNotificationCandidate,
  ctx: ViewerEligibilityContext
): boolean {
  const isAuthed = Boolean(ctx.userId);
  switch (item.audience) {
    case "all":
      return true;
    case "signed_out":
      return !isAuthed;
    case "authenticated":
      return isAuthed;
    case "no_purchases":
      return isAuthed && !ctx.hasAnyPurchase;
    case "enrolled":
      return isAuthed && ctx.enrolledCourseIds.size > 0;
    case "selected_courses":
      return isAuthed && Boolean(item.course_id && ctx.enrolledCourseIds.has(item.course_id));
    case "completed_courses":
      return isAuthed && Boolean(item.course_id && ctx.completedCourseIds.has(item.course_id));
    case "coupon_eligible": {
      const nowMs = ctx.now.getTime();
      if (!isCouponCurrentlyLive(item.coupon, nowMs)) return false;
      // Do not pitch a single-course offer to someone who already owns that course
      if (item.course_id && ctx.enrolledCourseIds.has(item.course_id)) return false;
      return true;
    }
    default:
      return false;
  }
}

/**
 * Computes strictly eligible, non-expired edge notifications (max 3 total, 1 per category),
 * ordered by priority ascending, then published_at descending.
 */
export function selectEligibleEdgeNotifications(
  candidates: RawNotificationCandidate[],
  ctx: ViewerEligibilityContext
): EdgeNotificationPublicItem[] {
  const nowMs = ctx.now.getTime();

  const eligible = candidates
    .filter((item) => {
      if (item.status !== "published" && item.status !== "scheduled") return false;
      if (!isWithinWindow(item.starts_at, item.expires_at, nowMs)) return false;
      if (item.status === "scheduled" && !item.starts_at) return false;

      // Hide unpublished course promos from public/unpaid discovery
      if (item.course_id && item.course && item.course.status !== "published") {
        // Enrolled learners may still receive course updates on an enrolled course
        if (!ctx.enrolledCourseIds.has(item.course_id)) return false;
      }

      // Offers MUST have a live, valid, non-exhausted coupon
      if (item.category === "offer") {
        if (!isCouponCurrentlyLive(item.coupon, nowMs)) return false;
        // Anti-spam rule: never promote a course offer to someone who already owns that course
        if (item.course_id && ctx.enrolledCourseIds.has(item.course_id)) return false;
      }

      if (!matchesAudience(item, ctx)) return false;
      if (item.action_url && !isSafeInternalActionPath(item.action_url)) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      const at = a.published_at ? new Date(a.published_at).getTime() : 0;
      const bt = b.published_at ? new Date(b.published_at).getTime() : 0;
      return bt - at;
    });

  // At most one active notification per category, max 3 total
  const pickedByCat = new Map<EdgeNotificationCategory, RawNotificationCandidate>();
  for (const item of eligible) {
    if (!pickedByCat.has(item.category)) {
      pickedByCat.set(item.category, item);
    }
    if (pickedByCat.size >= 3) break;
  }

  const orderedCats: EdgeNotificationCategory[] = ["offer", "course", "announcement"];
  const results: EdgeNotificationPublicItem[] = [];
  for (const cat of orderedCats) {
    const item = pickedByCat.get(cat);
    if (!item) continue;

    const effectiveExpiry =
      item.category === "offer" && item.coupon?.expires_at
        ? item.expires_at && new Date(item.expires_at) < new Date(item.coupon.expires_at)
          ? item.expires_at
          : item.coupon.expires_at
        : item.expires_at;

    results.push({
      id: item.id,
      version: item.version,
      category: item.category,
      label: CATEGORY_LABELS[item.category],
      title: item.title,
      description: item.description,
      actionType: item.action_type,
      actionLabel: item.action_label,
      actionUrl: item.action_url,
      couponCode: item.category === "offer" || item.action_type === "copy_coupon" ? item.coupon?.code ?? null : null,
      expiresAt: effectiveExpiry,
      read: ctx.readKeys.has(`${item.id}:v${item.version}`),
    });
  }

  return results;
}
