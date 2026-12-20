import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyRazorpayCallbackSignature } from "@/lib/domain/pricing";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createRazorpayClient } from "@/lib/razorpay";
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
        // Never activate enrollment for failed, pending, cancelled, or merely authorized payments
        if (payment.status === "captured") {
          const { data: orderRow } = await adminDb
            .from("orders")
            .select("id, user_id")
            .eq("razorpay_order_id", parsed.data.razorpay_order_id)
            .maybeSingle();

          if (orderRow && (!user || String(orderRow.user_id) === user.id)) {
            await adminDb.rpc("mw_fulfill_course_purchase", {
              p_order_id: orderRow.id,
              p_provider_payment_id: parsed.data.razorpay_payment_id,
              p_amount_paise: Number(payment.amount),
              p_method: payment.method ?? null,
              p_recipient_email: user?.email ?? "",
            });
            fulfilled = true;
          }
        }
      } catch {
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
