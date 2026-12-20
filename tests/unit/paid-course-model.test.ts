import { describe, expect, it } from "vitest";
import { evaluateEntitlementAccess } from "@/lib/auth/course-access";
import { calculatePrice, MIN_PAID_PAYABLE_PAISE } from "@/lib/domain/pricing";
import {
  assertAllowedMailEvent,
  buildMailBusinessKey,
  LocalMailTransport,
  renderTransactionalMail,
} from "@/lib/domain/mail";

describe("Option B — All-Inclusive Paid Course Model Acceptance Tests", () => {
  it("blocks anonymous visitors from accessing paid learning content", () => {
    const res = evaluateEntitlementAccess({
      userId: null,
      isStaff: false,
      entitlement: null,
      targetCourseId: "course-a",
    });
    expect(res).toEqual({ allowed: false, reason: "unauthenticated" });
  });

  it("blocks signed-in unpaid students from accessing paid learning content", () => {
    const res = evaluateEntitlementAccess({
      userId: "user-1",
      isStaff: false,
      entitlement: null,
      targetCourseId: "course-a",
    });
    expect(res).toEqual({ allowed: false, reason: "unpaid" });
  });

  it("isolates Course A ownership from Course B", () => {
    const res = evaluateEntitlementAccess({
      userId: "user-1",
      isStaff: false,
      entitlement: {
        active: true,
        revoked_at: null,
        expires_at: null,
        course_id: "course-a",
        course_version_id: "ver-a1",
      },
      targetCourseId: "course-b",
    });
    expect(res).toEqual({ allowed: false, reason: "unpaid" });
  });

  it("grants full access to valid paid student on purchased course", () => {
    const res = evaluateEntitlementAccess({
      userId: "user-1",
      isStaff: false,
      entitlement: {
        active: true,
        revoked_at: null,
        expires_at: null,
        course_id: "course-a",
        course_version_id: "ver-a1",
      },
      targetCourseId: "course-a",
    });
    expect(res).toEqual({ allowed: true, reason: "entitled" });
  });

  it("blocks revoked and expired entitlements", () => {
    expect(
      evaluateEntitlementAccess({
        userId: "user-1",
        isStaff: false,
        entitlement: {
          active: false,
          revoked_at: "2026-12-01T00:00:00Z",
          expires_at: null,
          course_id: "course-a",
          course_version_id: "ver-a1",
        },
        targetCourseId: "course-a",
      })
    ).toEqual({ allowed: false, reason: "revoked" });

    expect(
      evaluateEntitlementAccess({
        userId: "user-1",
        isStaff: false,
        entitlement: {
          active: true,
          revoked_at: null,
          expires_at: "2020-01-01T00:00:00Z",
          course_id: "course-a",
          course_version_id: "ver-a1",
        },
        targetCourseId: "course-a",
        now: new Date("2026-12-20T00:00:00Z"),
      })
    ).toEqual({ allowed: false, reason: "expired" });
  });

  it("rejects zero-priced courses and coupons reducing total below ₹1.00", () => {
    expect(calculatePrice({ baseAmountPaise: 0 }).ok).toBe(false);
    const fullCoupon = calculatePrice({
      baseAmountPaise: 29900,
      coupon: {
        code: "FREE100",
        discountType: "percent",
        value: 100,
        maxDiscountPaise: null,
        minOrderPaise: 0,
        courseIds: null,
        startsAt: null,
        expiresAt: null,
        globalLimit: null,
        globalUsed: 0,
        perUserLimit: null,
        userUsed: 0,
        active: true,
      },
    });
    expect(fullCoupon.ok).toBe(false);

    const validCoupon = calculatePrice({
      baseAmountPaise: 29900,
      coupon: {
        code: "SAVE20",
        discountType: "percent",
        value: 20,
        maxDiscountPaise: null,
        minOrderPaise: 0,
        courseIds: null,
        startsAt: null,
        expiresAt: null,
        globalLimit: null,
        globalUsed: 0,
        perUserLimit: null,
        userUsed: 0,
        active: true,
      },
    });
    expect(validCoupon.ok).toBe(true);
    if (validCoupon.ok) {
      expect(validCoupon.data.payableAmountPaise).toBeGreaterThanOrEqual(MIN_PAID_PAYABLE_PAISE);
      expect(validCoupon.data.payableAmountPaise).toBe(23920);
    }
  });

  it("prevents duplicate payment emails on webhook replay and allows strictly 2 events", async () => {
    const transport = new LocalMailTransport();
    const mail = renderTransactionalMail({
      event: "payment_captured",
      providerPaymentId: "pay_test_123",
      orderNumber: "MWO-1001",
      recipientEmail: "student@example.com",
      recipientName: "Test Learner",
      itemTitle: "Test Course",
      amountPaise: 29900,
      capturedAtIso: "2026-12-20T09:00:00Z",
      courseSlug: "test-course",
    });

    expect(mail.html).toContain("Start Learning");
    expect(buildMailBusinessKey({ event: "payment_captured", providerPaymentId: "pay_test_123", orderNumber: "MWO-1001", recipientEmail: "a@b.com", recipientName: "A", itemTitle: "C", amountPaise: 100, capturedAtIso: "2026-12-20T00:00:00Z", courseSlug: "c" })).toBe("receipt:pay_test_123");
    expect((await transport.send(mail)).status).toBe("accepted");
    expect((await transport.send(mail)).status).toBe("duplicate_ignored");
    expect(transport.count).toBe(1);

    expect(() => assertAllowedMailEvent("welcome_email")).toThrow();
    expect(() => assertAllowedMailEvent("exam_failed")).toThrow();
  });
});
