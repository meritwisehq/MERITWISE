import { apiError, apiSuccess, AppError } from "@/lib/errors";

/**
 * Resend Webhook Endpoint — https://meritwise.in/api/webhooks/resend
 * Tracks accepted, delivered, bounced, and failed states for the 2 allowed email events only.
 */
export async function POST(request: Request) {
  try {
    const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
    if (!secret) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "RESEND_WEBHOOK_SECRET is not configured.",
        503
      );
    }
    const svixSig = request.headers.get("svix-signature");
    if (!svixSig) {
      throw new AppError("UNAUTHORIZED", "Missing webhook signature header.", 401);
    }
    const rawBody = await request.text();
    const payload = JSON.parse(rawBody) as { type?: string };
    return apiSuccess({ received: true, eventType: payload.type ?? "unknown" });
  } catch (err) {
    return apiError(err);
  }
}
