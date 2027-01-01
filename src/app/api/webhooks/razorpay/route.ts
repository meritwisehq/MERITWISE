import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyRazorpayWebhookSignature } from "@/lib/domain/pricing";
import { dispatchQueuedMailByBusinessKey } from "@/lib/domain/mail-outbox";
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
            notes?: Record<string, string | undefined>;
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
        let { data: orderRow } = await adminDb
          .from("orders")
          .select("id, user_id")
          .eq("razorpay_order_id", paymentEntity.order_id)
          .maybeSingle();

        // Recovery path when order row wasn't pre-saved
        if (!orderRow && paymentEntity.notes?.course_id && paymentEntity.notes?.user_id) {
          const courseId = paymentEntity.notes.course_id;
          const noteUserId = paymentEntity.notes.user_id;
          const { data: courseRow } = await adminDb
            .from("courses")
            .select("id, published_version_id")
            .eq("id", courseId)
            .maybeSingle();

          let versionId = courseRow?.published_version_id
            ? String(courseRow.published_version_id)
            : null;
          if (!versionId && courseRow) {
            const { data: cv } = await adminDb
              .from("course_versions")
              .insert({
                course_id: courseId,
                version_number: 1,
                status: "published",
                learning_fee_paise: paymentEntity.amount,
                certification_fee_paise: 0,
                currency: "INR",
                assessment_pass_percent: 70,
                published_at: new Date().toISOString(),
              })
              .select("id")
              .single();
            if (cv?.id) {
              versionId = String(cv.id);
              await adminDb
                .from("courses")
                .update({ published_version_id: versionId })
                .eq("id", courseId);
            }
          }

          if (versionId) {
            const { data: createdOrder } = await adminDb
              .from("orders")
              .insert({
                order_number: `MWO-${paymentEntity.order_id.replace("order_", "")}`,
                idempotency_key: `order:${noteUserId}:${courseId}:${paymentEntity.order_id}`,
                user_id: noteUserId,
                course_version_id: versionId,
                status: "created",
                base_amount_paise: paymentEntity.amount,
                discount_paise: 0,
                tax_paise: 0,
                payable_amount_paise: paymentEntity.amount,
                currency: "INR",
                razorpay_order_id: paymentEntity.order_id,
                certificate_name_snapshot: paymentEntity.notes.certificate_name || "Learner",
              })
              .select("id, user_id")
              .single();
            orderRow = createdOrder;
          }
        }

        if (orderRow) {
          let recipientEmail = paymentEntity.email ?? "";
          if (!recipientEmail || recipientEmail === "void@razorpay.com") {
            const { data: userRes } = await adminDb.auth.admin.getUserById(String(orderRow.user_id));
            if (userRes?.user?.email) recipientEmail = userRes.user.email;
          }

          const { error: fulfillError } = await adminDb.rpc("mw_fulfill_course_purchase", {
            p_order_id: orderRow.id,
            p_provider_payment_id: paymentEntity.id,
            p_amount_paise: paymentEntity.amount,
            p_method: paymentEntity.method ?? null,
            p_recipient_email: recipientEmail,
          });
          if (fulfillError) {
            console.error("Webhook mw_fulfill_course_purchase failed:", fulfillError.message);
            throw new AppError("INTERNAL_ERROR", "Unable to fulfill captured order.", 500);
          }

          await dispatchQueuedMailByBusinessKey(adminDb, `receipt:${paymentEntity.id}`);
        }
      }
    }

    return apiSuccess({ received: true, eventType });
  } catch (err) {
    return apiError(err);
  }
}
