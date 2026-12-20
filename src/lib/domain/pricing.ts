import crypto from "node:crypto";

/**
 * Pricing, Coupon & Razorpay Signature Verification Engine.
 * All amounts are strictly integer paise (INR). Zero floating-point drift.
 */

export interface CouponRule {
  code: string;
  discountType: "fixed" | "percent";
  /** For fixed: paise. For percent: basis points or integer percent 1..100 */
  value: number;
  maxDiscountPaise: number | null;
  minOrderPaise: number;
  courseIds: string[] | null; // null = applies to all eligible courses
  startsAt: string | null;
  expiresAt: string | null;
  globalLimit: number | null;
  globalUsed: number;
  perUserLimit: number | null;
  userUsed: number;
  active: boolean;
}

export interface PriceBreakdown {
  baseAmountPaise: number;
  discountPaise: number;
  taxableAmountPaise: number;
  taxPaise: number;
  taxRateBps: number;
  payableAmountPaise: number;
  appliedCouponCode: string | null;
  isComplimentary: boolean;
}

export const MIN_PAID_PAYABLE_PAISE = 100; // ₹1.00 floor under Option B all-inclusive paid model

export function calculatePrice(params: {
  baseAmountPaise: number;
  /** Optional GST/tax rate in basis points (e.g. 1800 = 18%). Defaults to 0 until tax treatment is approved. */
  taxRateBps?: number;
  coupon?: CouponRule | null;
  courseId?: string;
  now?: Date;
  /** Under Option B paid-only model, coupons may never reduce payable total to zero. */
  allowZeroTotal?: boolean;
}): { ok: true; data: PriceBreakdown } | { ok: false; error: string } {
  const base = Math.max(0, Math.round(params.baseAmountPaise));
  if (!params.allowZeroTotal && base < MIN_PAID_PAYABLE_PAISE) {
    return {
      ok: false,
      error: "A valid positive course price (minimum ₹1.00) is required for enrollment.",
    };
  }
  const taxRateBps = Math.max(0, Math.round(params.taxRateBps ?? 0));
  const now = params.now ?? new Date();
  let discount = 0;
  let appliedCouponCode: string | null = null;

  if (params.coupon) {
    const c = params.coupon;
    if (!c.active) return { ok: false, error: "This coupon is no longer active." };
    if (c.startsAt && new Date(c.startsAt) > now) {
      return { ok: false, error: "This coupon is not valid yet." };
    }
    if (c.expiresAt && new Date(c.expiresAt) <= now) {
      return { ok: false, error: "This coupon has expired." };
    }
    if (c.globalLimit !== null && c.globalUsed >= c.globalLimit) {
      return { ok: false, error: "This coupon has reached its maximum usage limit." };
    }
    if (c.perUserLimit !== null && c.userUsed >= c.perUserLimit) {
      return { ok: false, error: "You have already used this coupon the maximum number of times." };
    }
    if (c.courseIds && params.courseId && !c.courseIds.includes(params.courseId)) {
      return { ok: false, error: "This coupon is not eligible for the selected course." };
    }
    if (base < c.minOrderPaise) {
      return { ok: false, error: "Order amount does not meet the minimum required for this coupon." };
    }

    if (c.discountType === "fixed") {
      discount = Math.min(base, Math.max(0, Math.round(c.value)));
    } else {
      const pct = Math.max(0, Math.min(100, c.value));
      discount = Math.floor((base * pct) / 100);
    }
    if (c.maxDiscountPaise !== null) {
      discount = Math.min(discount, Math.max(0, Math.round(c.maxDiscountPaise)));
    }
    discount = Math.min(discount, base);
    appliedCouponCode = c.code.toUpperCase();
  }

  const taxable = base - discount;
  const tax = taxRateBps > 0 ? Math.round((taxable * taxRateBps) / 10000) : 0;
  const payable = taxable + tax;

  if (!params.allowZeroTotal && payable < MIN_PAID_PAYABLE_PAISE) {
    return {
      ok: false,
      error: "Coupons cannot reduce the payable course total below ₹1.00.",
    };
  }

  return {
    ok: true,
    data: {
      baseAmountPaise: base,
      discountPaise: discount,
      taxableAmountPaise: taxable,
      taxPaise: tax,
      taxRateBps,
      payableAmountPaise: payable,
      appliedCouponCode,
      isComplimentary: payable === 0,
    },
  };
}

/**
 * Timing-safe HMAC-SHA256 verification for Razorpay Checkout callback.
 * Payload format per Razorpay docs: `${order_id}|${payment_id}`.
 */
export function verifyRazorpayCallbackSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  if (!params.orderId || !params.paymentId || !params.signature || !params.keySecret) {
    return false;
  }
  const expected = crypto
    .createHmac("sha256", params.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(params.signature.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Timing-safe HMAC-SHA256 verification for Razorpay webhooks against EXACT RAW request bytes.
 */
export function verifyRazorpayWebhookSignature(params: {
  rawBody: string | Buffer;
  signatureHeader: string;
  webhookSecret: string;
}): boolean {
  if (!params.signatureHeader || !params.webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", params.webhookSecret)
    .update(params.rawBody)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(params.signatureHeader.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function computeNetReceipts(params: {
  grossCapturedPaise: number;
  refundedPaise: number;
  gatewayFeePaise: number | null;
  gatewayFeeTaxPaise: number | null;
}): { netPaise: number; feesIncomplete: boolean } {
  const feesIncomplete = params.gatewayFeePaise === null || params.gatewayFeeTaxPaise === null;
  const fees = (params.gatewayFeePaise ?? 0) + (params.gatewayFeeTaxPaise ?? 0);
  return {
    netPaise: params.grossCapturedPaise - params.refundedPaise - fees,
    feesIncomplete,
  };
}
