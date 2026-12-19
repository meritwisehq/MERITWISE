import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyRazorpayCallbackSignature } from "@/lib/domain/pricing";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "RAZORPAY_KEY_SECRET is not configured. Payment cannot be verified.",
        503
      );
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Missing Razorpay payment callback parameters.", 400);
    }

    const valid = verifyRazorpayCallbackSignature({
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
      keySecret,
    });

    if (!valid) {
      throw new AppError(
        "PAYMENT_VERIFICATION_FAILED",
        "Payment signature verification failed. No entitlement has been granted.",
        400
      );
    }

    return apiSuccess({
      verified: true,
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      note: "Final entitlement unlocks once provider captured state is atomically persisted in the ledger.",
    });
  } catch (err) {
    return apiError(err);
  }
}
