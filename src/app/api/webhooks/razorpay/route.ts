import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyRazorpayWebhookSignature } from "@/lib/domain/pricing";

/**
 * Razorpay Webhook Endpoint — https://meritwise.in/api/webhooks/razorpay
 * Reads EXACT RAW bytes before JSON parsing per official Razorpay docs.
 */
export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "RAZORPAY_WEBHOOK_SECRET is not configured.",
        503
      );
    }

    const signature = request.headers.get("x-razorpay-signature") ?? "";
    const rawBody = await request.text();

    const valid = verifyRazorpayWebhookSignature({
      rawBody,
      signatureHeader: signature,
      webhookSecret,
    });

    if (!valid) {
      throw new AppError("PAYMENT_VERIFICATION_FAILED", "Invalid webhook signature.", 401);
    }

    const event = JSON.parse(rawBody) as { event?: string };
    return apiSuccess({ received: true, eventType: event.event ?? "unknown" });
  } catch (err) {
    return apiError(err);
  }
}
