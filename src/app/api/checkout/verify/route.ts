import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyRazorpayCallbackSignature } from "@/lib/domain/pricing";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createRazorpayClient } from "@/lib/razorpay";
import { dispatchQueuedMailByBusinessKey } from "@/lib/domain/mail-outbox";
import { getCurrentUser } from "@/lib/supabase/server";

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
        "Payment signature verification failed. No enrollment has been created.",
        400
      );
    }

    let fulfilled = false;
    const adminDb = createAdminSupabaseClient();
    const rzp = createRazorpayClient();
    const user = await getCurrentUser();

    if (adminDb && rzp) {
      try {
        const payment = await rzp.client.payments.fetch(parsed.data.razorpay_payment_id);
        if (payment.status === "captured") {
          let { data: orderRow } = await adminDb
            .from("orders")
            .select("id, user_id")
            .eq("razorpay_order_id", parsed.data.razorpay_order_id)
            .maybeSingle();

          // Recovery path: if order row was not pre-saved (e.g. legacy course without version snapshot),
          // construct it strictly from the authoritative provider payment notes & course record.
          if (!orderRow && payment.notes && typeof payment.notes === "object") {
            const notes = payment.notes as Record<string, string | undefined>;
            const courseId = notes.course_id;
            const noteUserId = notes.user_id || user?.id;
            if (courseId && noteUserId && (!user || noteUserId === user.id)) {
              const { data: courseRow } = await adminDb
                .from("courses")
                .select("id, published_version_id, selling_price_paise")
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
                    learning_fee_paise: Number(payment.amount),
                    certification_fee_paise: 0,
                    currency: "INR",
                    assessment_pass_percent: 70,
                    published_at: new Date().toISOString(),
                  })
                  .select("id")
                  .single();
                if (cv) {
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
                    order_number: `MWO-${parsed.data.razorpay_order_id.replace("order_", "")}`,
                    idempotency_key: `order:${noteUserId}:${courseId}:${parsed.data.razorpay_order_id}`,
                    user_id: noteUserId,
                    course_version_id: versionId,
                    status: "created",
                    base_amount_paise: Number(payment.amount),
                    discount_paise: 0,
                    tax_paise: 0,
                    payable_amount_paise: Number(payment.amount),
                    currency: "INR",
                    razorpay_order_id: parsed.data.razorpay_order_id,
                    certificate_name_snapshot: notes.certificate_name || "Learner",
                  })
                  .select("id, user_id")
                  .single();
                orderRow = createdOrder;
              }
            }
          }

          if (orderRow && (!user || String(orderRow.user_id) === user.id)) {
            let recipientEmail = user?.email ?? "";
            if (!recipientEmail && typeof payment.email === "string" && payment.email !== "void@razorpay.com") {
              recipientEmail = payment.email;
            }
            if (!recipientEmail) {
              const { data: userRes } = await adminDb.auth.admin.getUserById(String(orderRow.user_id));
              if (userRes?.user?.email) recipientEmail = userRes.user.email;
            }

            const { error: fulfillError } = await adminDb.rpc("mw_fulfill_course_purchase", {
              p_order_id: orderRow.id,
              p_provider_payment_id: parsed.data.razorpay_payment_id,
              p_amount_paise: Number(payment.amount),
              p_method: payment.method ?? null,
              p_recipient_email: recipientEmail,
            });
            if (fulfillError) {
              console.error("mw_fulfill_course_purchase failed:", fulfillError.message);
            } else {
              fulfilled = true;
              await dispatchQueuedMailByBusinessKey(
                adminDb,
                `receipt:${parsed.data.razorpay_payment_id}`
              );
            }
          }
        }
      } catch (err) {
        console.error("Payment verification fulfillment error:", err);
        // Signed webhook handler remains authoritative fallback if provider fetch times out
      }
    }

    return apiSuccess({
      verified: true,
      fulfilled,
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      note: fulfilled
        ? "Enrollment and full course access are now active."
        : "Signature verified. Course enrollment activates immediately once captured payment settles.",
    });
  } catch (err) {
    return apiError(err);
  }
}
