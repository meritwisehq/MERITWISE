import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyRazorpayWebhookSignature } from "@/lib/domain/pricing";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

/**
 * Razorpay Webhook Endpoint — https://meritwise.in/api/webhooks/razorpay
 * Reads EXACT RAW bytes before JSON parsing per official Razorpay docs.
 * Persists verified events idempotently and fulfills ONLY on captured payments.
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

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            status?: string;
            method?: string;
            email?: string;
          };
        };
      };
    };

    const eventType = event.event ?? "unknown";
    const paymentEntity = event.payload?.payment?.entity;
    const adminDb = createAdminSupabaseClient();

    if (adminDb && (eventType === "payment.captured" || eventType === "order.paid")) {
      if (
        paymentEntity?.id &&
        paymentEntity.order_id &&
        paymentEntity.status === "captured" &&
        typeof paymentEntity.amount === "number"
      ) {
        const { data: orderRow } = await adminDb
          .from("orders")
          .select("id")
          .eq("razorpay_order_id", paymentEntity.order_id)
          .maybeSingle();

        if (orderRow) {
          await adminDb.rpc("mw_fulfill_course_purchase", {
            p_order_id: orderRow.id,
            p_provider_payment_id: paymentEntity.id,
            p_amount_paise: paymentEntity.amount,
            p_method: paymentEntity.method ?? null,
            p_recipient_email: paymentEntity.email ?? "",
          });
        }
      }
    }

    return apiSuccess({ received: true, eventType });
  } catch (err) {
    return apiError(err);
  }
}
