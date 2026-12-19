import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { formatDateIST } from "@/lib/format";

/**
 * Credential ID generator & real A4 landscape vector PDF generator (§10).
 * - Non-sequential, high-entropy public verification code
 * - Authentic gold mark (public/brand/logo-gold.png)
 * - Subtle guilloché corners & watermark
 * - Scannable QR code pointing to https://meritwise.in/verify/{code}
 * - Permanent "SAMPLE — NOT ISSUED" watermark when isSample=true (and NO valid QR)
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Ambiguity-free Base32

export function generateCredentialCode(): string {
  const bytes = crypto.randomBytes(12);
  let raw = "";
  for (let i = 0; i < bytes.length; i++) {
    raw += ALPHABET[bytes[i]! % ALPHABET.length];
  }
  return `MW-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export interface CertificatePdfInput {
  recipientName: string;
  courseTitle: string;
  credentialCode: string;
  issuedAtIso: string;
  classification?: string;
  skills?: string[];
  signerName?: string;
  signerTitle?: string;
  isSample?: boolean;
}

// A4 landscape in PDF points (297mm × 210mm)
const A4_WIDTH = 841.89;
const A4_HEIGHT = 595.28;

function wrapTextLines(
  text: string,
  maxWidth: number,
  measure: (s: string) => number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (measure(candidate) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateCertificatePdf(input: CertificatePdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(
    input.isSample
      ? "MERITWISE Sample Certificate Preview"
      : `MERITWISE Certificate — ${input.recipientName}`
  );
  pdf.setAuthor("MERITWISE");
  pdf.setCreator("MERITWISE Credential Engine");

  const page = pdf.addPage([A4_WIDTH, A4_HEIGHT]);

  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const serifRegular = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const sansRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Palette matching §04 tokens
  const ivory = rgb(248 / 255, 245 / 255, 239 / 255);
  const paperDeep = rgb(238 / 255, 231 / 255, 217 / 255);
  const obsidian = rgb(16 / 255, 16 / 255, 17 / 255);
  const graphite = rgb(52 / 255, 52 / 255, 56 / 255);
  const gold = rgb(189 / 255, 153 / 255, 83 / 255);
  const deepGold = rgb(146 / 255, 113 / 255, 57 / 255);

  // Warm ivory background
  page.drawRectangle({ x: 0, y: 0, width: A4_WIDTH, height: A4_HEIGHT, color: ivory });

  // Outer fine gold frame + inner hairline
  page.drawRectangle({
    x: 28,
    y: 28,
    width: A4_WIDTH - 56,
    height: A4_HEIGHT - 56,
    borderColor: gold,
    borderWidth: 1.4,
  });
  page.drawRectangle({
    x: 36,
    y: 36,
    width: A4_WIDTH - 72,
    height: A4_HEIGHT - 72,
    borderColor: paperDeep,
    borderWidth: 0.8,
  });

  // Quiet guilloché corner arcs
  const corners = [
    [36, 36],
    [A4_WIDTH - 36, 36],
    [36, A4_HEIGHT - 36],
    [A4_WIDTH - 36, A4_HEIGHT - 36],
  ];
  for (const [cx, cy] of corners) {
    for (const r of [18, 28, 38]) {
      page.drawCircle({
        x: cx!,
        y: cy!,
        size: r,
        borderColor: gold,
        borderOpacity: 0.16,
        borderWidth: 0.6,
      });
    }
  }

  // Embed authentic all-gold logo mark
  const logoPath = path.join(process.cwd(), "public", "brand", "logo-gold.png");
  if (fs.existsSync(logoPath)) {
    const logoBytes = fs.readFileSync(logoPath);
    const logoImg = await pdf.embedPng(logoBytes);
    // Centered subtle watermark (5% opacity)
    page.drawImage(logoImg, {
      x: A4_WIDTH / 2 - 140,
      y: A4_HEIGHT / 2 - 85,
      width: 280,
      height: 170,
      opacity: 0.05,
    });
    // Top official mark
    page.drawImage(logoImg, {
      x: A4_WIDTH / 2 - 28,
      y: A4_HEIGHT - 106,
      width: 56,
      height: 34,
    });
  }

  // Wordmark
  const wm = "MERITWISE";
  const wmWidth = sansBold.widthOfTextAtSize(wm, 13);
  page.drawText(wm, {
    x: A4_WIDTH / 2 - wmWidth / 2,
    y: A4_HEIGHT - 126,
    size: 13,
    font: sansBold,
    color: obsidian,
  });

  const subtitle = "CERTIFICATE OF COMPLETION";
  const subW = sansRegular.widthOfTextAtSize(subtitle, 9.5);
  page.drawText(subtitle, {
    x: A4_WIDTH / 2 - subW / 2,
    y: A4_HEIGHT - 154,
    size: 9.5,
    font: sansRegular,
    color: deepGold,
  });

  // Statement
  const preText = "This certifies that";
  const preW = serifItalic.widthOfTextAtSize(preText, 14);
  page.drawText(preText, {
    x: A4_WIDTH / 2 - preW / 2,
    y: A4_HEIGHT - 196,
    size: 14,
    font: serifItalic,
    color: graphite,
  });

  // Adaptive recipient name sizing for long names
  const safeName = input.recipientName.trim() || "Learner Name";
  let nameSize = 38;
  if (safeName.length > 26) nameSize = 32;
  if (safeName.length > 36) nameSize = 26;
  const nameLines = wrapTextLines(safeName, A4_WIDTH - 180, (s) => serifBold.widthOfTextAtSize(s, nameSize));
  let curY = A4_HEIGHT - 246;
  for (const line of nameLines.slice(0, 2)) {
    const lw = serifBold.widthOfTextAtSize(line, nameSize);
    page.drawText(line, {
      x: A4_WIDTH / 2 - lw / 2,
      y: curY,
      size: nameSize,
      font: serifBold,
      color: obsidian,
    });
    curY -= nameSize + 4;
  }

  // Subtle gold divider
  page.drawLine({
    start: { x: A4_WIDTH / 2 - 110, y: curY + 18 },
    end: { x: A4_WIDTH / 2 + 110, y: curY + 18 },
    thickness: 0.9,
    color: gold,
  });

  // Course completion statement
  const body = "has completed all required lessons and passed the formal assessment for";
  const bodyW = serifRegular.widthOfTextAtSize(body, 13);
  page.drawText(body, {
    x: A4_WIDTH / 2 - bodyW / 2,
    y: curY - 10,
    size: 13,
    font: serifRegular,
    color: graphite,
  });

  const courseSize = input.courseTitle.length > 42 ? 19 : 23;
  const courseLines = wrapTextLines(input.courseTitle, A4_WIDTH - 200, (s) =>
    serifBold.widthOfTextAtSize(s, courseSize)
  );
  let cyCourse = curY - 42;
  for (const line of courseLines.slice(0, 2)) {
    const cw = serifBold.widthOfTextAtSize(line, courseSize);
    page.drawText(line, {
      x: A4_WIDTH / 2 - cw / 2,
      y: cyCourse,
      size: courseSize,
      font: serifBold,
      color: obsidian,
    });
    cyCourse -= courseSize + 6;
  }

  if (input.classification) {
    const clText = `Awarded with ${input.classification}`;
    const clW = sansBold.widthOfTextAtSize(clText, 10);
    page.drawText(clText, {
      x: A4_WIDTH / 2 - clW / 2,
      y: cyCourse - 6,
      size: 10,
      font: sansBold,
      color: deepGold,
    });
    cyCourse -= 22;
  }

  if (input.skills && input.skills.length > 0) {
    const skillStr = `Verified skills: ${input.skills.slice(0, 5).join(" · ")}`;
    const skW = sansRegular.widthOfTextAtSize(skillStr, 9);
    page.drawText(skillStr, {
      x: Math.max(72, A4_WIDTH / 2 - skW / 2),
      y: cyCourse - 8,
      size: 9,
      font: sansRegular,
      color: graphite,
    });
  }

  // Footer left: Issue Date & Credential ID
  const dateLabel = input.isSample ? "SAMPLE PREVIEW" : formatDateIST(input.issuedAtIso, false);
  page.drawText("DATE OF ISSUE", { x: 74, y: 112, size: 7.5, font: sansBold, color: deepGold });
  page.drawText(dateLabel, { x: 74, y: 97, size: 10.5, font: sansRegular, color: obsidian });

  page.drawText("CREDENTIAL ID", { x: 74, y: 76, size: 7.5, font: sansBold, color: deepGold });
  page.drawText(input.isSample ? "SAMPLE — NOT ISSUED" : input.credentialCode, {
    x: 74,
    y: 61,
    size: 10,
    font: sansBold,
    color: obsidian,
  });

  // Footer center: Approved Signatory placeholder or real name
  const sigName = input.signerName || "Academic Board, MERITWISE";
  const sigTitle = input.signerTitle || "Issuing Authority (Pending Final Signatory)";
  page.drawLine({
    start: { x: A4_WIDTH / 2 - 90, y: 92 },
    end: { x: A4_WIDTH / 2 + 90, y: 92 },
    thickness: 0.7,
    color: graphite,
  });
  const snW = serifBold.widthOfTextAtSize(sigName, 10.5);
  page.drawText(sigName, {
    x: A4_WIDTH / 2 - snW / 2,
    y: 77,
    size: 10.5,
    font: serifBold,
    color: obsidian,
  });
  const stW = sansRegular.widthOfTextAtSize(sigTitle, 7.8);
  page.drawText(sigTitle, {
    x: A4_WIDTH / 2 - stW / 2,
    y: 64,
    size: 7.8,
    font: sansRegular,
    color: graphite,
  });

  // Restrained gold embossed seal circle
  page.drawCircle({
    x: A4_WIDTH - 200,
    y: 88,
    size: 28,
    borderColor: gold,
    borderWidth: 1.5,
    color: ivory,
  });
  page.drawCircle({
    x: A4_WIDTH - 200,
    y: 88,
    size: 22,
    borderColor: deepGold,
    borderWidth: 0.7,
  });
  const sealTxt = "VERIFIED";
  const sealW = sansBold.widthOfTextAtSize(sealTxt, 6.2);
  page.drawText(sealTxt, {
    x: A4_WIDTH - 200 - sealW / 2,
    y: 86,
    size: 6.2,
    font: sansBold,
    color: deepGold,
  });

  // Footer right: Scannable QR ONLY for real issued credentials (never valid QR on samples)
  if (input.isSample) {
    page.drawRectangle({
      x: A4_WIDTH - 134,
      y: 58,
      width: 66,
      height: 66,
      borderColor: gold,
      borderWidth: 0.9,
      color: paperDeep,
    });
    const noQr = "NO VALID QR";
    const nqW = sansBold.widthOfTextAtSize(noQr, 6.5);
    page.drawText(noQr, {
      x: A4_WIDTH - 101 - nqW / 2,
      y: 89,
      size: 6.5,
      font: sansBold,
      color: deepGold,
    });

    // Diagonal permanent SAMPLE overprint
    const stamp = "SAMPLE — NOT ISSUED";
    const stampW = sansBold.widthOfTextAtSize(stamp, 36);
    page.drawText(stamp, {
      x: A4_WIDTH / 2 - stampW / 2 + 20,
      y: A4_HEIGHT / 2 - 20,
      size: 36,
      font: sansBold,
      color: deepGold,
      opacity: 0.17,
    });
  } else {
    const verifyUrl = `${PRODUCTION_ORIGIN}/verify/${encodeURIComponent(input.credentialCode)}`;
    const qrPng = await QRCode.toBuffer(verifyUrl, {
      type: "png",
      width: 220,
      margin: 2,
      color: { dark: "#101011", light: "#F8F5EF" },
    });
    const qrImg = await pdf.embedPng(qrPng);
    page.drawImage(qrImg, {
      x: A4_WIDTH - 136,
      y: 58,
      width: 68,
      height: 68,
    });
    const vtxt = "Scan to verify";
    const vw = sansRegular.widthOfTextAtSize(vtxt, 7);
    page.drawText(vtxt, {
      x: A4_WIDTH - 102 - vw / 2,
      y: 48,
      size: 7,
      font: sansRegular,
      color: graphite,
    });
  }

  return pdf.save();
}
