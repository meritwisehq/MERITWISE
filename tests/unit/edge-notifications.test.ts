import { describe, expect, it } from "vitest";
import {
  isSafeInternalActionPath,
  istLocalInputToUtcIso,
  utcIsoToIstLocalInput,
} from "@/lib/notifications/validation";
import {
  selectEligibleEdgeNotifications,
  type RawNotificationCandidate,
  type ViewerEligibilityContext,
} from "@/lib/notifications/eligibility";

const BASE_NOW = new Date("2026-12-20T12:00:00.000Z");

function makeCandidate(overrides: Partial<RawNotificationCandidate> = {}): RawNotificationCandidate {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    version: 1,
    category: "announcement",
    title: "All-inclusive learning",
    description: "Every course includes lessons, assessment and certificate.",
    action_type: "link",
    action_label: "How it works",
    action_url: "/how-it-works",
    course_id: null,
    coupon_id: null,
    audience: "all",
    priority: 10,
    status: "published",
    starts_at: null,
    expires_at: null,
    published_at: "2026-12-20T10:00:00.000Z",
    course: null,
    coupon: null,
    ...overrides,
  };
}

function makeCtx(overrides: Partial<ViewerEligibilityContext> = {}): ViewerEligibilityContext {
  return {
    now: BASE_NOW,
    userId: null,
    enrolledCourseIds: new Set(),
    completedCourseIds: new Set(),
    hasAnyPurchase: false,
    readKeys: new Set(),
    ...overrides,
  };
}

describe("Edge Notifications — validation, timezone & eligibility", () => {
  it("allows safe internal paths and blocks external/encoded/admin redirects", () => {
    expect(isSafeInternalActionPath("/courses")).toBe(true);
    expect(isSafeInternalActionPath("/course/full-stack-web-development")).toBe(true);
    expect(isSafeInternalActionPath("/how-it-works")).toBe(true);
    expect(isSafeInternalActionPath("https://evil.example.com")).toBe(false);
    expect(isSafeInternalActionPath("//evil.example.com")).toBe(false);
    expect(isSafeInternalActionPath("/%2f/evil.example.com")).toBe(false);
    expect(isSafeInternalActionPath("javascript:alert(1)")).toBe(false);
    expect(isSafeInternalActionPath("/admin")).toBe(false);
    expect(isSafeInternalActionPath("/api/edge-notifications")).toBe(false);
  });

  it("converts Asia/Kolkata scheduling inputs cleanly to/from UTC", () => {
    const utc = istLocalInputToUtcIso("2026-12-21T10:30");
    expect(utc).toBe("2026-12-21T05:00:00.000Z");
    expect(utcIsoToIstLocalInput(utc)).toBe("2026-12-21T10:30");
  });

  it("hides drafts, paused, archived, future-scheduled & expired notifications", () => {
    const rows = [
      makeCandidate({ id: "d1", status: "draft" }),
      makeCandidate({ id: "p1", status: "paused" }),
      makeCandidate({ id: "a1", status: "archived" }),
      makeCandidate({ id: "s1", status: "scheduled", starts_at: "2026-12-21T00:00:00Z" }),
      makeCandidate({ id: "e1", status: "published", expires_at: "2026-12-20T11:00:00Z" }),
    ];
    expect(selectEligibleEdgeNotifications(rows, makeCtx())).toHaveLength(0);
  });

  it("enforces max 3 notifications, 1 per category, ordered by priority", () => {
    const rows = [
      makeCandidate({ id: "a-low", category: "announcement", priority: 20, title: "Low" }),
      makeCandidate({ id: "a-high", category: "announcement", priority: 1, title: "High" }),
      makeCandidate({
        id: "c1",
        category: "course",
        priority: 5,
        title: "Course update",
        course_id: "c-uuid",
        course: { id: "c-uuid", slug: "fs", status: "published" },
      }),
      makeCandidate({
        id: "o1",
        category: "offer",
        priority: 2,
        title: "Save now",
        coupon_id: "cp-1",
        coupon: {
          id: "cp-1",
          code: "TEST10",
          active: true,
          starts_at: null,
          expires_at: "2026-12-30T00:00:00Z",
          global_limit: 100,
          global_used: 5,
        },
      }),
    ];
    const result = selectEligibleEdgeNotifications(rows, makeCtx());
    expect(result).toHaveLength(3);
    expect(result.map((r) => r.category)).toEqual(["offer", "course", "announcement"]);
    expect(result.find((r) => r.category === "announcement")?.title).toBe("High");
  });

  it("rejects offers with inactive/expired/exhausted coupons and hides owned course promos", () => {
    const rows = [
      makeCandidate({
        id: "bad-coupon",
        category: "offer",
        coupon_id: "cp-bad",
        coupon: {
          id: "cp-bad",
          code: "DEAD10",
          active: false,
          starts_at: null,
          expires_at: null,
          global_limit: null,
          global_used: 0,
        },
      }),
      makeCandidate({
        id: "owned-offer",
        category: "offer",
        course_id: "owned-course",
        course: { id: "owned-course", slug: "fs", status: "published" },
        coupon_id: "cp-ok",
        coupon: {
          id: "cp-ok",
          code: "SAVE10",
          active: true,
          starts_at: null,
          expires_at: "2026-12-30T00:00:00Z",
          global_limit: 50,
          global_used: 2,
        },
      }),
    ];
    expect(
      selectEligibleEdgeNotifications(rows, makeCtx({ userId: "u1", enrolledCourseIds: new Set(["owned-course"]) }))
    ).toHaveLength(0);
    expect(selectEligibleEdgeNotifications(rows, makeCtx())).toHaveLength(1);
  });

  it("supports audience rules and re-marks unread when notification version increases", () => {
    const rows = [
      makeCandidate({ id: "signed-out", category: "announcement", audience: "signed_out", version: 1 }),
      makeCandidate({
        id: "completed",
        category: "course",
        audience: "completed_courses",
        course_id: "course-a",
        version: 2,
      }),
    ];
    expect(selectEligibleEdgeNotifications(rows, makeCtx())).toHaveLength(1);
    const authed = selectEligibleEdgeNotifications(
      rows,
      makeCtx({
        userId: "u1",
        enrolledCourseIds: new Set(["course-a"]),
        completedCourseIds: new Set(["course-a"]),
        readKeys: new Set(["completed:v1"]), // older version was read!
      })
    );
    expect(authed).toHaveLength(1);
    expect(authed[0]?.read).toBe(false);
  });
});
