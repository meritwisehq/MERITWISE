import fs from "node:fs";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

/**
 * Reusable AXIOMIS TECHNOLOGIES corporate financial document generator.
 * Matches the Swiss-editorial corporate stationery reference layout:
 * - Soft paper white (#FCFBF8), carbon black (#111111), champagne gold (#B99A52),
 *   stone grey (#777570), subtle divider (#DDD9D0).
 * - Dominant AXIOMIS TECHNOLOGIES dual-brand header on left, Meritwise stacked lockup right.
 * - Full-edge flowing champagne-gold parallel contour ribbon along the right margin.
 * - Left-dominant TOTAL AMOUNT PAID (₹399.00) with discreet right-aligned INR label.
 * - Official AXIOMIS colour symbol (public/brand/axiomis-logo-color.png) in header
 *   and isolated monochrome symbol (public/brand/axiomis-symbol.png) for the
 *   oversized lower-right 3.6% watermark.
 */

export interface ReceiptLineItem {
  title: string;
  subtitle?: string;
  description?: string;
  amountPaise: number;
}

export interface CorporateReceiptInput {
  receiptNumber: string;
  paymentStatus: "paid" | "pending" | "failed" | "refunded" | string;
  issuedAtIso: string;
  customerName: string;
  customerEmail?: string | null;
  billingAddress?: string | null;
  items: ReceiptLineItem[];
  subtotalPaise: number;
  discountPaise?: number;
  discountLabel?: string | null;
  taxPaise?: number;
  taxLabel?: string | null;
  totalPaise: number;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  orderReference?: string | null;
  product?: {
    name: string;
    domain: string;
    logoPngPath?: string;
  };
  isTaxInvoice?: boolean;
}

const MM = 2.8346456693;
const A4_WIDTH = 210 * MM; // 595.28 pt
const A4_HEIGHT = 297 * MM; // 841.89 pt
const MARGIN_X = 19 * MM; // 53.86 pt
const CONTENT_W = A4_WIDTH - MARGIN_X * 2;

const COLORS = {
  paper: rgb(0xfc / 255, 0xfb / 255, 0xf8 / 255), // #FCFBF8
  carbon: rgb(0x11 / 255, 0x11 / 255, 0x11 / 255), // #111111
  gold: rgb(0xb9 / 255, 0x9a / 255, 0x52 / 255), // #B99A52
  stone: rgb(0x77 / 255, 0x75 / 255, 0x70 / 255), // #777570
  divider: rgb(0xdd / 255, 0xd9 / 255, 0xd0 / 255), // #DDD9D0
};

const fileCache = new Map<string, Buffer | null>();

function readPublicAsset(relPath: string): Buffer | null {
  if (fileCache.has(relPath)) return fileCache.get(relPath) ?? null;
  try {
    const abs = path.join(process.cwd(), "public", relPath);
    if (!fs.existsSync(abs)) {
      fileCache.set(relPath, null);
      return null;
    }
    const buf = fs.readFileSync(abs);
    fileCache.set(relPath, buf);
    return buf;
  } catch {
    fileCache.set(relPath, null);
    return null;
  }
}

export function formatRupeeExact(paise: number): string {
  const safe = Math.round(Number.isFinite(paise) ? paise : 0);
  return (
    "₹" +
    new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe / 100)
  );
}

export function formatReceiptDateIST(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "—" };
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
  const time =
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d) + " IST";
  return { date, time };
}

export function formatPaymentMethodLabel(raw?: string | null): string {
  const m = (raw ?? "").trim().toLowerCase();
  if (!m) return "Online payment";
  if (m === "card") return "Card";
  if (m === "upi") return "UPI";
  if (m === "netbanking") return "Net Banking";
  if (m === "wallet") return "Wallet";
  if (m === "emi") return "EMI";
  return m.charAt(0).toUpperCase() + m.slice(1);
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || !words[0]) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${line} ${words[i]}`;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i]!;
    }
  }
  lines.push(line);
  return lines;
}

/**
 * Draws a continuous vertical ribbon of delicate champagne-gold parallel contours
 * flowing subtly along the right peripheral margin (top-down SVG Y coordinates).
 */
function drawRightEdgeContours(page: PDFPage) {
  const count = 10;
  for (let i = 0; i < count; i++) {
    const shift = i * 7.8;
    const d = `M ${548 + shift} -10 C ${504 + shift * 0.72} 175, ${538 + shift * 0.65} 345, ${512 + shift * 0.8} 520 C ${488 + shift * 0.9} 660, ${535 + shift * 0.7} 775, ${562 + shift * 0.5} ${A4_HEIGHT + 16}`;
    page.drawSvgPath(d, {
      x: 0,
      y: A4_HEIGHT,
      borderColor: COLORS.gold,
      borderWidth: 0.42,
      borderOpacity: 0.16 - i * 0.008,
    });
  }
}

export async function generateCorporateReceiptPdf(
  input: CorporateReceiptInput
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const product = input.product ?? {
    name: "Meritwise",
    domain: "meritwise.in",
    logoPngPath: "brand/logo-dark.png",
  };

  pdfDoc.setTitle(`Payment Receipt ${input.receiptNumber} — AXIOMIS TECHNOLOGIES`);
  pdfDoc.setAuthor("AXIOMIS TECHNOLOGIES");
  pdfDoc.setSubject(`${product.name} Payment Receipt`);
  pdfDoc.setCreator("AXIOMIS TECHNOLOGIES Financial Document System");

  const regularBytes = readPublicAsset("fonts/Manrope-Regular.ttf");
  const mediumBytes = readPublicAsset("fonts/Manrope-Medium.ttf");
  const semiBoldBytes = readPublicAsset("fonts/Manrope-SemiBold.ttf");
  const boldBytes = readPublicAsset("fonts/Manrope-Bold.ttf");
  const monoBytes = readPublicAsset("fonts/IBMPlexMono-Regular.ttf");

  if (!regularBytes || !semiBoldBytes || !boldBytes || !monoBytes) {
    throw new Error("Required embedded PDF fonts are missing from public/fonts/.");
  }

  const fontRegular = await pdfDoc.embedFont(regularBytes);
  const fontMedium = await pdfDoc.embedFont(mediumBytes ?? regularBytes);
  const fontSemiBold = await pdfDoc.embedFont(semiBoldBytes);
  const fontBold = await pdfDoc.embedFont(boldBytes);
  const fontMono = await pdfDoc.embedFont(monoBytes);

  const productLogoBytes = product.logoPngPath ? readPublicAsset(product.logoPngPath) : null;
  const productLogo = productLogoBytes ? await pdfDoc.embedPng(productLogoBytes) : null;

  // Monochrome carbon-black symbol for the oversized lower-right watermark
  const axiomisLogoBytes = readPublicAsset("brand/axiomis-symbol.png");
  const axiomisLogo = axiomisLogoBytes ? await pdfDoc.embedPng(axiomisLogoBytes) : null;

  // Full-colour AXIOMIS symbol for the corporate header lockup (fallback to monochrome)
  const axiomisHeaderLogoBytes = readPublicAsset("brand/axiomis-logo-color.png");
  const axiomisHeaderLogo = axiomisHeaderLogoBytes
    ? await pdfDoc.embedPng(axiomisHeaderLogoBytes)
    : axiomisLogo;

  const { date: payDate, time: payTime } = formatReceiptDateIST(input.issuedAtIso);
  const statusNorm = input.paymentStatus.toLowerCase();
  const displayStatus =
    statusNorm === "captured" || statusNorm === "paid"
      ? "PAID"
      : statusNorm.toUpperCase().replace("_", " ");

  const drawTrackedText = (
    page: PDFPage,
    text: string,
    x: number,
    y: number,
    size: number,
    font: PDFFont,
    color: ReturnType<typeof rgb>,
    tracking: number
  ) => {
    let cursorX = x;
    for (const ch of text) {
      page.drawText(ch, { x: cursorX, y, size, font, color });
      cursorX += font.widthOfTextAtSize(ch, size) + tracking;
    }
  };

  const drawPageChrome = (page: PDFPage, isContinuation: boolean) => {
    // Full-bleed soft paper white
    page.drawRectangle({
      x: 0,
      y: 0,
      width: A4_WIDTH,
      height: A4_HEIGHT,
      color: COLORS.paper,
    });

    // Subtle right-edge gold contour ribbon
    drawRightEdgeContours(page);

    // Oversized asymmetric lower-right AXIOMIS watermark (3.6% opacity when official PNG supplied)
    if (axiomisLogo) {
      const wmW = 152 * MM;
      const wmH = (axiomisLogo.height / axiomisLogo.width) * wmW;
      page.drawImage(axiomisLogo, {
        x: A4_WIDTH - wmW * 0.72,
        y: -wmH * 0.08,
        width: wmW,
        height: wmH,
        opacity: 0.036,
      });
    }

    const topY = A4_HEIGHT - 19 * MM;
    const headerBottomY = topY - 58; // Shared baseline for BOTH left & right lockups

    // LEFT: Dominant AXIOMIS TECHNOLOGIES stacked lockup (vertically locked to headerBottomY)
    let leftX = MARGIN_X;
    if (axiomisHeaderLogo) {
      const symH = 12.2 * MM;
      const symW = (axiomisHeaderLogo.width / axiomisHeaderLogo.height) * symH;
      // Optical center aligned between top of AXIOMIS and bottom of TECHNOLOGIES/axiomis.in
      page.drawImage(axiomisHeaderLogo, {
        x: MARGIN_X,
        y: headerBottomY + 4,
        width: symW,
        height: symH,
      });
      leftX = MARGIN_X + symW + 4.2 * MM;
    }
    page.drawText("AXIOMIS", {
      x: leftX,
      y: headerBottomY + 29,
      size: 16.5,
      font: fontBold,
      color: COLORS.carbon,
    });
    drawTrackedText(page, "TECHNOLOGIES", leftX, headerBottomY + 15.5, 8.2, fontMedium, COLORS.carbon, 2.2);
    page.drawText("axiomis.in", {
      x: leftX,
      y: headerBottomY,
      size: 8.2,
      font: fontRegular,
      color: COLORS.stone,
    });

    // RIGHT: Secondary Meritwise horizontal lockup (symbol BESIDE wordmark, matching left side)
    const rightEdge = A4_WIDTH - MARGIN_X;
    if (!isContinuation) {
      const pName = product.name;
      const pNameSize = 13.5;
      const pNameW = fontSemiBold.widthOfTextAtSize(pName, pNameSize);
      const pNameBaselineY = headerBottomY + 28;
      if (productLogo) {
        const logoH = 7.4 * MM;
        const logoW = (productLogo.width / productLogo.height) * logoH;
        const gap = 3.0 * MM;
        page.drawImage(productLogo, {
          x: rightEdge - pNameW - gap - logoW,
          y: pNameBaselineY - 4,
          width: logoW,
          height: logoH,
        });
      }
      page.drawText(pName, {
        x: rightEdge - pNameW,
        y: pNameBaselineY,
        size: pNameSize,
        font: fontSemiBold,
        color: COLORS.carbon,
      });
      const pTag = "A product of AXIOMIS TECHNOLOGIES";
      page.drawText(pTag, {
        x: rightEdge - fontRegular.widthOfTextAtSize(pTag, 7.6),
        y: headerBottomY + 13.5,
        size: 7.6,
        font: fontRegular,
        color: COLORS.stone,
      });
      page.drawText(product.domain, {
        x: rightEdge - fontRegular.widthOfTextAtSize(product.domain, 8.2),
        y: headerBottomY,
        size: 8.2,
        font: fontRegular,
        color: COLORS.stone,
      });
    } else {
      const cont = `Receipt no. ${input.receiptNumber} (continued)`;
      page.drawText(cont, {
        x: rightEdge - fontRegular.widthOfTextAtSize(cont, 8.5),
        y: headerBottomY,
        size: 8.5,
        font: fontRegular,
        color: COLORS.stone,
      });
    }

    // Header bottom rule with generous breathing space
    const divY = headerBottomY - 22;
    page.drawLine({
      start: { x: MARGIN_X, y: divY },
      end: { x: rightEdge, y: divY },
      thickness: 0.65,
      color: COLORS.divider,
    });

    // Anchored bottom footer
    const footerBottomLineY = 18 * MM;
    page.drawText("AXIOMIS TECHNOLOGIES", {
      x: MARGIN_X,
      y: footerBottomLineY,
      size: 8.4,
      font: fontBold,
      color: COLORS.carbon,
    });
    const footerDomains = `axiomis.in / ${product.domain}`;
    page.drawText(footerDomains, {
      x: rightEdge - fontRegular.widthOfTextAtSize(footerDomains, 8.2),
      y: footerBottomLineY,
      size: 8.2,
      font: fontRegular,
      color: COLORS.stone,
    });

    // Thin champagne-gold bottom bar (1.5 mm)
    page.drawRectangle({
      x: 0,
      y: 0,
      width: A4_WIDTH,
      height: 1.5 * MM,
      color: COLORS.gold,
    });

    return divY;
  };

  let page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  const rightEdge = A4_WIDTH - MARGIN_X;
  let y = drawPageChrome(page, false);

  // Gold eyebrow + Document Heading + right-aligned PAID status
  y -= 36;
  drawTrackedText(page, "PAYMENT RECEIPT", MARGIN_X, y, 8.2, fontSemiBold, COLORS.gold, 1.3);

  y -= 34;
  page.drawText("Payment receipt", {
    x: MARGIN_X,
    y,
    size: 32,
    font: fontSemiBold,
    color: COLORS.carbon,
  });
  page.drawText(displayStatus, {
    x: rightEdge - fontBold.widthOfTextAtSize(displayStatus, 10.5),
    y: y + 6,
    size: 10.5,
    font: fontBold,
    color: COLORS.carbon,
  });

  y -= 22;
  page.drawText(`Receipt no. ${input.receiptNumber}`, {
    x: MARGIN_X,
    y,
    size: 9.5,
    font: fontRegular,
    color: COLORS.stone,
  });

  // Subtle rule separating title block from metadata
  y -= 20;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: rightEdge, y },
    thickness: 0.55,
    color: COLORS.divider,
  });

  // Two-column Issued To (left) / Payment Date (flush right-aligned to grid)
  y -= 28;
  drawTrackedText(page, "ISSUED TO", MARGIN_X, y, 7.8, fontSemiBold, COLORS.stone, 0.8);
  const pdLabel = "PAYMENT DATE";
  const pdTracking = 0.8;
  const pdW =
    pdLabel.split("").reduce((acc, ch) => acc + fontSemiBold.widthOfTextAtSize(ch, 7.8), 0) +
    pdTracking * (pdLabel.length - 1);
  drawTrackedText(page, pdLabel, rightEdge - pdW, y, 7.8, fontSemiBold, COLORS.stone, pdTracking);

  y -= 20;
  let leftY = y;
  for (const ln of wrapText(input.customerName || "Customer", fontSemiBold, 12, CONTENT_W * 0.52)) {
    page.drawText(ln, { x: MARGIN_X, y: leftY, size: 12, font: fontSemiBold, color: COLORS.carbon });
    leftY -= 16;
  }
  if (input.customerEmail) {
    page.drawText(input.customerEmail, {
      x: MARGIN_X,
      y: leftY,
      size: 9.5,
      font: fontRegular,
      color: COLORS.stone,
    });
    leftY -= 14;
  }
  if (input.billingAddress) {
    for (const ln of wrapText(input.billingAddress, fontRegular, 9.2, CONTENT_W * 0.52)) {
      page.drawText(ln, { x: MARGIN_X, y: leftY, size: 9.2, font: fontRegular, color: COLORS.stone });
      leftY -= 13;
    }
  }

  // Exact matching size (12 pt SemiBold / 9.5 pt Regular) and exact matching baselines
  page.drawText(payDate, {
    x: rightEdge - fontSemiBold.widthOfTextAtSize(payDate, 12),
    y,
    size: 12,
    font: fontSemiBold,
    color: COLORS.carbon,
  });
  page.drawText(payTime, {
    x: rightEdge - fontRegular.widthOfTextAtSize(payTime, 9.5),
    y: y - 16,
    size: 9.5,
    font: fontRegular,
    color: COLORS.stone,
  });

  y = Math.min(leftY, y - 30) - 24;

  // Editorial Itemised Table
  const drawTableHeader = () => {
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: rightEdge, y },
      thickness: 0.65,
      color: COLORS.divider,
    });
    y -= 20;
    drawTrackedText(page, "DESCRIPTION", MARGIN_X, y, 7.8, fontSemiBold, COLORS.stone, 0.8);
    const amtLabel = "AMOUNT";
    page.drawText(amtLabel, {
      x: rightEdge - fontSemiBold.widthOfTextAtSize(amtLabel, 7.8),
      y,
      size: 7.8,
      font: fontSemiBold,
      color: COLORS.stone,
    });
    y -= 12;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: rightEdge, y },
      thickness: 0.55,
      color: COLORS.divider,
    });
  };

  drawTableHeader();

  const descMaxW = CONTENT_W * 0.72;
  const minContentY = 58 * MM;

  for (const item of input.items) {
    if (y < minContentY + 60) {
      page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      y = drawPageChrome(page, true) - 34;
      drawTableHeader();
    }

    y -= 26;
    const amtStr = formatRupeeExact(item.amountPaise);
    page.drawText(amtStr, {
      x: rightEdge - fontSemiBold.widthOfTextAtSize(amtStr, 11.2),
      y,
      size: 11.2,
      font: fontSemiBold,
      color: COLORS.carbon,
    });

    for (const ln of wrapText(item.title, fontSemiBold, 11.8, descMaxW)) {
      page.drawText(ln, { x: MARGIN_X, y, size: 11.8, font: fontSemiBold, color: COLORS.carbon });
      y -= 17;
    }
    if (item.subtitle) {
      page.drawText(item.subtitle, {
        x: MARGIN_X,
        y,
        size: 9.8,
        font: fontRegular,
        color: COLORS.stone,
      });
      y -= 16;
    }
    if (item.description) {
      for (const ln of wrapText(item.description, fontRegular, 9.2, descMaxW)) {
        page.drawText(ln, { x: MARGIN_X, y, size: 9.2, font: fontRegular, color: COLORS.stone });
        y -= 13.5;
      }
    }

    y -= 10;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: rightEdge, y },
      thickness: 0.55,
      color: COLORS.divider,
    });
  }

  // Optional multi-item / discount / tax breakdown
  const hasBreakdown =
    input.items.length > 1 ||
    (input.discountPaise ?? 0) > 0 ||
    (input.taxPaise ?? 0) > 0;

  if (hasBreakdown) {
    y -= 20;
    const rowX = MARGIN_X + CONTENT_W * 0.5;
    const drawBreakRow = (label: string, value: string) => {
      page.drawText(label, { x: rowX, y, size: 9.4, font: fontRegular, color: COLORS.stone });
      page.drawText(value, {
        x: rightEdge - fontMedium.widthOfTextAtSize(value, 9.4),
        y,
        size: 9.4,
        font: fontMedium,
        color: COLORS.carbon,
      });
      y -= 17;
    };
    drawBreakRow("Subtotal", formatRupeeExact(input.subtotalPaise));
    if ((input.discountPaise ?? 0) > 0) {
      drawBreakRow(
        input.discountLabel ? `Discount (${input.discountLabel})` : "Discount",
        `-${formatRupeeExact(input.discountPaise ?? 0)}`
      );
    }
    if ((input.taxPaise ?? 0) > 0) {
      drawBreakRow(input.taxLabel ?? "Applicable taxes", formatRupeeExact(input.taxPaise ?? 0));
    }
  }

  // Prominent LEFT-aligned Total Amount Paid + discreet right-aligned INR
  y -= 34;
  drawTrackedText(page, "TOTAL AMOUNT PAID", MARGIN_X, y, 8.2, fontSemiBold, COLORS.stone, 0.9);

  y -= 42;
  page.drawText(formatRupeeExact(input.totalPaise), {
    x: MARGIN_X,
    y,
    size: 38,
    font: fontBold,
    color: COLORS.carbon,
  });
  const currLabel = "INR";
  page.drawText(currLabel, {
    x: rightEdge - fontMedium.widthOfTextAtSize(currLabel, 9.5),
    y: y + 10,
    size: 9.5,
    font: fontMedium,
    color: COLORS.stone,
  });

  // Payment Information (left labels, crisp right-aligned values)
  y -= 52;
  drawTrackedText(page, "PAYMENT INFORMATION", MARGIN_X, y, 8.2, fontSemiBold, COLORS.gold, 1.0);

  const infoRows: Array<{ label: string; value: string; bold?: boolean; mono?: boolean }> = [
    { label: "Received by", value: "AXIOMIS TECHNOLOGIES", bold: true },
    { label: "Payment method", value: formatPaymentMethodLabel(input.paymentMethod) },
  ];
  if (input.paymentReference) {
    infoRows.push({ label: "Payment reference", value: input.paymentReference, mono: true });
  }
  if (input.orderReference) {
    infoRows.push({ label: "Order reference", value: input.orderReference, mono: true });
  }

  y -= 26;
  for (const row of infoRows) {
    page.drawText(row.label, {
      x: MARGIN_X,
      y,
      size: 9.6,
      font: fontRegular,
      color: COLORS.stone,
    });
    const f = row.mono ? fontMono : row.bold ? fontSemiBold : fontMedium;
    const s = row.mono ? 9.0 : 9.6;
    page.drawText(row.value, {
      x: rightEdge - f.widthOfTextAtSize(row.value, s),
      y,
      size: s,
      font: f,
      color: COLORS.carbon,
    });
    y -= 23;
  }

  // Legal acknowledgement anchored cleanly above footer rule
  const ackRuleY = 44 * MM;
  page.drawLine({
    start: { x: MARGIN_X, y: ackRuleY },
    end: { x: rightEdge, y: ackRuleY },
    thickness: 0.55,
    color: COLORS.divider,
  });
  page.drawText(
    `This receipt acknowledges payment received by AXIOMIS TECHNOLOGIES for a purchase made through ${product.name}.`,
    { x: MARGIN_X, y: ackRuleY - 18, size: 8.2, font: fontRegular, color: COLORS.stone }
  );
  if (!input.isTaxInvoice) {
    page.drawText("This electronically generated receipt is not a GST tax invoice.", {
      x: MARGIN_X,
      y: ackRuleY - 30,
      size: 8.2,
      font: fontRegular,
      color: COLORS.stone,
    });
  }

  return pdfDoc.save();
}
