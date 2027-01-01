import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  calculatePrice,
  computeNetReceipts,
  verifyRazorpayCallbackSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/domain/pricing";
import {
  assertAllowedMailEvent,
  buildMailBusinessKey,
  buildResendIdempotencyKey,
  LocalMailTransport,
  renderTransactionalMail,
} from "@/lib/domain/mail";
import {
  isResendLiveConfigured,
  mapResendWebhookStatus,
} from "@/lib/domain/mail-outbox";

describe("Pricing, coupons & Razorpay verification (§09)", () => {
  it("rejects 100% coupon reducing payable total to ₹0 under Option B paid-only model", () => {
    const res = calculatePrice({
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
        globalLimit: 10,
        globalUsed: 0,
        perUserLimit: 1,
        userUsed: 0,
        active: true,
      },
    });
    expect(res.ok).toBe(false);
  });

  it("rejects expired or exhausted coupons", () => {
    const expired = calculatePrice({
      baseAmountPaise: 29900,
      now: new Date("2026-12-20T00:00:00Z"),
      coupon: {
        code: "OLD",
        discountType: "fixed",
        value: 5000,
        maxDiscountPaise: null,
        minOrderPaise: 0,
        courseIds: null,
        startsAt: null,
        expiresAt: "2026-12-19T00:00:00Z",
        globalLimit: null,
        globalUsed: 0,
        perUserLimit: null,
        userUsed: 0,
        active: true,
      },
    });
    expect(expired.ok).toBe(false);
  });

  it("verifies Razorpay callback and raw-byte webhook HMAC signatures", () => {
    const secret = "test_rzp_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const sig = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

    expect(verifyRazorpayCallbackSignature({ orderId, paymentId, signature: sig, keySecret: secret })).toBe(true);
    expect(verifyRazorpayCallbackSignature({ orderId, paymentId, signature: sig + "0", keySecret: secret })).toBe(false);

    const rawBody = JSON.stringify({ event: "payment.captured", payload: { id: "pay_1" } });
    const whSig = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    expect(verifyRazorpayWebhookSignature({ rawBody, signatureHeader: whSig, webhookSecret: secret })).toBe(true);
    expect(
      verifyRazorpayWebhookSignature({ rawBody: rawBody + " ", signatureHeader: whSig, webhookSecret: secret })
    ).toBe(false);
  });

  it("distinguishes unknown gateway fees from zero in net receipts", () => {
    const unknown = computeNetReceipts({
      grossCapturedPaise: 29900,
      refundedPaise: 0,
      gatewayFeePaise: null,
      gatewayFeeTaxPaise: null,
    });
    expect(unknown.feesIncomplete).toBe(true);
    const known = computeNetReceipts({
      grossCapturedPaise: 29900,
      refundedPaise: 0,
      gatewayFeePaise: 598,
      gatewayFeeTaxPaise: 108,
    });
    expect(known.feesIncomplete).toBe(false);
    expect(known.netPaise).toBe(29194);
  });
});

describe("Strict two-email contract (§11)", () => {
  it("forbids any email event outside payment_captured and certificate_issued", () => {
    expect(() => assertAllowedMailEvent("welcome")).toThrow(/forbidden/i);
    expect(() => assertAllowedMailEvent("exam_failed")).toThrow(/forbidden/i);
    expect(() => assertAllowedMailEvent("password_reset")).toThrow(/forbidden/i);
  });

  it("delivers exactly 2 messages for paid pass and ignores duplicate replays", async () => {
    const transport = new LocalMailTransport();
    const receipt = renderTransactionalMail({
      event: "payment_captured",
      providerPaymentId: "pay_001",
      orderNumber: "MW-ORD-1001",
      recipientEmail: "learner@example.com",
      recipientName: "Aarav <script>alert(1)</script>",
      itemTitle: "Accessible Web Interfaces",
      amountPaise: 29900,
      capturedAtIso: "2026-12-20T04:00:00Z",
      courseSlug: "accessible-web-interfaces",
    });
    const unlock = renderTransactionalMail({
      event: "certificate_issued",
      originalLineageId: "lin_001",
      credentialCode: "MW-ABCD-EFGH-JKLM",
      recipientEmail: "learner@example.com",
      recipientName: "Aarav",
      courseTitle: "Accessible Web Interfaces",
      issuedAtIso: "2026-12-20T05:00:00Z",
    });

    expect(receipt.html).not.toContain("<script>");
    expect((await transport.send(receipt)).status).toBe("accepted");
    expect((await transport.send(receipt)).status).toBe("duplicate_ignored");
    expect((await transport.send(unlock)).status).toBe("accepted");
    expect((await transport.send(unlock)).status).toBe("duplicate_ignored");
    expect(transport.count).toBe(2);
  });

  it("derives distinct certificate idempotency keys from originalLineageId", () => {
    const a = buildMailBusinessKey({
      event: "certificate_issued",
      originalLineageId: "lin_001",
      credentialCode: "MW-AAAA-BBBB-CCCC",
      recipientEmail: "a@example.com",
      recipientName: "Learner A",
      courseTitle: "Course",
      issuedAtIso: "2026-12-20T05:00:00Z",
    });
    const b = buildMailBusinessKey({
      event: "certificate_issued",
      originalLineageId: "lin_002",
      credentialCode: "MW-DDDD-EEEE-FFFF",
      recipientEmail: "b@example.com",
      recipientName: "Learner B",
      courseTitle: "Course",
      issuedAtIso: "2026-12-20T05:00:00Z",
    });
    expect(a).toBe("unlock:lin_001");
    expect(b).toBe("unlock:lin_002");
    expect(buildResendIdempotencyKey(a)).not.toBe(buildResendIdempotencyKey(b));
  });

  it("maps Resend webhook events to mail_outbox statuses and gates live mode", () => {
    expect(mapResendWebhookStatus("email.delivered")).toBe("delivered");
    expect(mapResendWebhookStatus("email.bounced")).toBe("bounced");
    expect(mapResendWebhookStatus("email.failed")).toBe("failed");
    expect(mapResendWebhookStatus("email.complained")).toBe("failed");
    expect(mapResendWebhookStatus("email.sent")).toBeNull();
    expect(isResendLiveConfigured()).toBe(false);
  });
});
