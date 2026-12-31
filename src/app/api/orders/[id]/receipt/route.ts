import { apiError, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { generateCorporateReceiptPdf } from "@/lib/domain/receipt-pdf";

/**
 * GET /api/orders/[id]/receipt
 * Generates the bespoke A4 portrait corporate Payment Receipt PDF issued by
 * AXIOMIS TECHNOLOGIES for a verified Meritwise purchase.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in to download your receipt.", 401);

    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const q = supabase
      .from("orders")
      .select(
        "id, order_number, razorpay_order_id, course_version_id, status, base_amount_paise, discount_paise, tax_paise, payable_amount_paise, currency, coupon_code, certificate_name_snapshot, created_at"
      )
      .eq("user_id", user.id);

    const { data: order } = isUuid
      ? await q.eq("id", id).maybeSingle()
      : id.startsWith("order_")
      ? await q.eq("razorpay_order_id", id).maybeSingle()
      : await q.eq("order_number", id).maybeSingle();

    if (!order) throw new AppError("NOT_FOUND", "Order not found.", 404);

    let courseTitle = "Course Enrolment";
    if (order.course_version_id) {
      const { data: cv } = await supabase
        .from("course_versions")
        .select("course_id")
        .eq("id", order.course_version_id)
        .maybeSingle();
      if (cv?.course_id) {
        const { data: c } = await supabase
          .from("courses")
          .select("title")
          .eq("id", cv.course_id)
          .maybeSingle();
        if (c?.title) courseTitle = String(c.title);
      }
    }

    const { data: payment } = await supabase
      .from("payments")
      .select("provider_payment_id, method, captured_at")
      .eq("order_id", order.id)
      .order("captured_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const pdfBytes = await generateCorporateReceiptPdf({
      receiptNumber: String(order.order_number),
      paymentStatus: String(order.status),
      issuedAtIso: String(payment?.captured_at ?? order.created_at),
      customerName: String(order.certificate_name_snapshot ?? "Customer"),
      customerEmail: user.email ?? null,
      items: [
        {
          title: courseTitle,
          subtitle: "Digital course enrolment",
          description: "Includes learning modules, resources, assessment and certification.",
          amountPaise: Number(order.base_amount_paise ?? order.payable_amount_paise),
        },
      ],
      subtotalPaise: Number(order.base_amount_paise ?? order.payable_amount_paise),
      discountPaise: Number(order.discount_paise ?? 0),
      discountLabel: order.coupon_code ? String(order.coupon_code) : null,
      taxPaise: Number(order.tax_paise ?? 0),
      totalPaise: Number(order.payable_amount_paise),
      paymentMethod: payment?.method ? String(payment.method) : null,
      paymentReference: payment?.provider_payment_id ? String(payment.provider_payment_id) : null,
      orderReference: order.razorpay_order_id ? String(order.razorpay_order_id) : null,
    });

    const safeFilename = `${String(order.order_number).replace(/[^A-Za-z0-9-_]/g, "")}-receipt.pdf`;

    return new Response(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeFilename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (err) {
    return apiError(err);
  }
}
