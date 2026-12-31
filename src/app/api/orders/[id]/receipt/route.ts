import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { apiError, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { formatDateIST } from "@/lib/format";
import { SITE_URL } from "@/lib/constants";

/**
 * Formats integer paise to plain ASCII INR string safe for standard PDF Helvetica fonts
 * (Helvetica lacks the Unicode U+20B9 ₹ glyph).
 */
function formatRsASCII(paise: number): string {
  const safe = Math.round(Number.isFinite(paise) ? paise : 0);
  const rupees = safe / 100;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: safe % 100 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rupees);
  return `INR ${formatted}`;
}

/**
 * GET /api/orders/[id]/receipt
 * Generates a crisp A4 portrait (595.28 x 841.89 pt) vector PDF payment receipt
 * strictly for the owning learner.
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

    let courseTitle = "MERITWISE Course Enrollment";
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

    // Build A4 Portrait PDF (210 × 297 mm)
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]);
    const { width, height } = page.getSize();

    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontSerif = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    const ink = rgb(0.067, 0.067, 0.067);
    const muted = rgb(0.37, 0.37, 0.37);
    const subtle = rgb(0.52, 0.52, 0.52);
    const gold = rgb(0.74, 0.6, 0.325);
    const line = rgb(0.88, 0.87, 0.84);
    const ivoryBg = rgb(0.985, 0.98, 0.965);

    const marginX = 52;
    const contentW = width - marginX * 2;

    // Subtle ivory card header strip
    page.drawRectangle({
      x: 0,
      y: height - 122,
      width,
      height: 122,
      color: ivoryBg,
    });
    page.drawRectangle({
      x: 0,
      y: height - 4,
      width,
      height: 4,
      color: gold,
    });

    // Brand Wordmark
    page.drawText("MERITWISE", {
      x: marginX,
      y: height - 62,
      size: 24,
      font: fontSerif,
      color: ink,
    });
    page.drawRectangle({
      x: marginX + 148,
      y: height - 61,
      width: 6,
      height: 6,
      color: gold,
    });
    page.drawText("A PRODUCT OF AXIOMIS TECHNOLOGIES", {
      x: marginX,
      y: height - 80,
      size: 8.5,
      font: fontRegular,
      color: subtle,
    });

    // Right side receipt badge
    const rightTitle = "PAYMENT RECEIPT";
    const rtW = fontBold.widthOfTextAtSize(rightTitle, 11);
    page.drawText(rightTitle, {
      x: width - marginX - rtW,
      y: height - 56,
      size: 11,
      font: fontBold,
      color: gold,
    });
    const orderRefStr = String(order.order_number);
    const orW = fontRegular.widthOfTextAtSize(orderRefStr, 10);
    page.drawText(orderRefStr, {
      x: width - marginX - orW,
      y: height - 74,
      size: 10,
      font: fontRegular,
      color: ink,
    });
    const statusStr = `STATUS: ${String(order.status).toUpperCase().replace("_", " ")}`;
    const stW = fontBold.widthOfTextAtSize(statusStr, 8.5);
    page.drawText(statusStr, {
      x: width - marginX - stW,
      y: height - 90,
      size: 8.5,
      font: fontBold,
      color: muted,
    });

    // Header bottom divider
    page.drawLine({
      start: { x: 0, y: height - 122 },
      end: { x: width, y: height - 122 },
      thickness: 0.75,
      color: line,
    });

    // Metadata two-column section
    let y = height - 168;
    page.drawText("BILLED TO", { x: marginX, y, size: 8, font: fontBold, color: subtle });
    page.drawText("RECEIPT DETAILS", {
      x: width / 2 + 12,
      y,
      size: 8,
      font: fontBold,
      color: subtle,
    });

    y -= 18;
    page.drawText(String(order.certificate_name_snapshot ?? "Learner"), {
      x: marginX,
      y,
      size: 12.5,
      font: fontBold,
      color: ink,
    });
    const issuedDate = formatDateIST(
      String(payment?.captured_at ?? order.created_at),
      true
    );
    page.drawText(`Date: ${issuedDate}`, {
      x: width / 2 + 12,
      y,
      size: 9.5,
      font: fontRegular,
      color: ink,
    });

    y -= 16;
    if (user.email) {
      page.drawText(user.email, {
        x: marginX,
        y,
        size: 9.5,
        font: fontRegular,
        color: muted,
      });
    }
    page.drawText(`Payment Method: ${String(payment?.method ?? "Online").toUpperCase()}`, {
      x: width / 2 + 12,
      y,
      size: 9.5,
      font: fontRegular,
      color: muted,
    });

    if (payment?.provider_payment_id) {
      y -= 15;
      page.drawText(`Payment ID: ${String(payment.provider_payment_id)}`, {
        x: width / 2 + 12,
        y,
        size: 9,
        font: fontRegular,
        color: muted,
      });
    }

    if (order.razorpay_order_id) {
      y -= 15;
      page.drawText(`Gateway Order: ${String(order.razorpay_order_id)}`, {
        x: width / 2 + 12,
        y,
        size: 9,
        font: fontRegular,
        color: muted,
      });
    }

    // Itemized Table
    y -= 48;
    page.drawRectangle({
      x: marginX,
      y: y - 8,
      width: contentW,
      height: 28,
      color: ivoryBg,
    });
    page.drawLine({
      start: { x: marginX, y: y + 20 },
      end: { x: width - marginX, y: y + 20 },
      thickness: 0.75,
      color: line,
    });
    page.drawText("DESCRIPTION", {
      x: marginX + 12,
      y: y + 2,
      size: 8.5,
      font: fontBold,
      color: muted,
    });
    const amtHdr = "AMOUNT";
    page.drawText(amtHdr, {
      x: width - marginX - 12 - fontBold.widthOfTextAtSize(amtHdr, 8.5),
      y: y + 2,
      size: 8.5,
      font: fontBold,
      color: muted,
    });

    y -= 32;
    page.drawText(courseTitle.slice(0, 68), {
      x: marginX + 12,
      y,
      size: 11,
      font: fontBold,
      color: ink,
    });
    const baseStr = formatRsASCII(Number(order.base_amount_paise ?? order.payable_amount_paise));
    page.drawText(baseStr, {
      x: width - marginX - 12 - fontRegular.widthOfTextAtSize(baseStr, 10.5),
      y,
      size: 10.5,
      font: fontRegular,
      color: ink,
    });

    y -= 16;
    page.drawText(
      "All-inclusive course enrollment (modules, resources, assessment, certificate)",
      {
        x: marginX + 12,
        y,
        size: 8.5,
        font: fontRegular,
        color: subtle,
      }
    );

    y -= 20;
    page.drawLine({
      start: { x: marginX, y },
      end: { x: width - marginX, y },
      thickness: 0.75,
      color: line,
    });

    // Totals summary
    const totalsX = width - marginX - 220;
    const drawTotalRow = (label: string, value: string, bold = false) => {
      y -= 22;
      const f = bold ? fontBold : fontRegular;
      const s = bold ? 12 : 9.5;
      const c = bold ? ink : muted;
      page.drawText(label, { x: totalsX, y, size: s, font: f, color: c });
      page.drawText(value, {
        x: width - marginX - 12 - f.widthOfTextAtSize(value, s),
        y,
        size: s,
        font: f,
        color: ink,
      });
    };

    drawTotalRow("Subtotal", baseStr);
    if (Number(order.discount_paise ?? 0) > 0) {
      drawTotalRow(
        order.coupon_code ? `Discount (${order.coupon_code})` : "Discount",
        `- ${formatRsASCII(Number(order.discount_paise))}`
      );
    }
    if (Number(order.tax_paise ?? 0) > 0) {
      drawTotalRow("Taxes", formatRsASCII(Number(order.tax_paise)));
    }

    y -= 12;
    page.drawLine({
      start: { x: totalsX, y },
      end: { x: width - marginX, y },
      thickness: 1,
      color: gold,
    });
    drawTotalRow(
      "TOTAL PAID",
      formatRsASCII(Number(order.payable_amount_paise)),
      true
    );

    // Legal & footer note
    page.drawLine({
      start: { x: marginX, y: 92 },
      end: { x: width - marginX, y: 92 },
      thickness: 0.6,
      color: line,
    });
    page.drawText(
      "This is a computer-generated payment receipt for digital course enrollment issued by AXIOMIS TECHNOLOGIES.",
      { x: marginX, y: 74, size: 8, font: fontRegular, color: subtle }
    );
    page.drawText(
      "No GST tax invoice is implied unless GST registration details are explicitly stated. Retain this receipt for your records.",
      { x: marginX, y: 61, size: 8, font: fontRegular, color: subtle }
    );
    page.drawText(`${SITE_URL}`, {
      x: marginX,
      y: 42,
      size: 8.5,
      font: fontBold,
      color: gold,
    });

    const pdfBytes = await pdfDoc.save();
    const safeFilename = `${orderRefStr.replace(/[^A-Za-z0-9-_]/g, "")}-receipt.pdf`;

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
