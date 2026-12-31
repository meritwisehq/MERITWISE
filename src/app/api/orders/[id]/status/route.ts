import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

/**
 * GET /api/orders/[id]/status
 * Returns live status for a single order owned by the signed-in user.
 * Matches by internal UUID, order_number, or razorpay_order_id.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in to inspect your order.", 401);

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const query = supabase
      .from("orders")
      .select(
        "id, order_number, razorpay_order_id, course_version_id, status, base_amount_paise, discount_paise, tax_paise, payable_amount_paise, currency, coupon_code, certificate_name_snapshot, created_at, updated_at"
      )
      .eq("user_id", user.id);

    const { data: order, error } = isUuid
      ? await query.eq("id", id).maybeSingle()
      : id.startsWith("order_")
      ? await query.eq("razorpay_order_id", id).maybeSingle()
      : await query.eq("order_number", id).maybeSingle();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    if (!order) throw new AppError("NOT_FOUND", "Order not found.", 404);

    const { data: payments } = await supabase
      .from("payments")
      .select("provider_payment_id, status, amount_paise, method, captured_at")
      .eq("order_id", order.id)
      .order("captured_at", { ascending: false })
      .limit(3);

    return apiSuccess({
      order: {
        id: order.id,
        orderNumber: order.order_number,
        razorpayOrderId: order.razorpay_order_id,
        status: order.status,
        baseAmountPaise: order.base_amount_paise,
        discountPaise: order.discount_paise,
        taxPaise: order.tax_paise,
        payableAmountPaise: order.payable_amount_paise,
        currency: order.currency,
        couponCode: order.coupon_code,
        certificateName: order.certificate_name_snapshot,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
      },
      payments: payments ?? [],
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    return apiError(err);
  }
}
