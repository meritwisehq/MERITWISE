import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { formatDateIST } from "@/lib/format";

/**
 * Credential ID generator & contemporary editorial A4 landscape vector PDF generator.
 * - Non-sequential, high-entropy public verification code
 * - Archival warm-ivory surface with restrained monochromatic Swiss grid (zero ornamental borders)
 * - Authentic all-gold MERITWISE logo mark & oversized subtle watermark
 * - Scannable QR verification pointing to https://meritwise.in/verify/{code}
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
      ? "MERITWISE Certificate Preview"
      : `MERITWISE Certificate — ${input.recipientName}`
  );
  pdf.setAuthor("MERITWISE");
  pdf.setCreator("MERITWISE");

  const page = pdf.addPage([A4_WIDTH, A4_HEIGHT]);

  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const serifRegular = await pdf.embedFont(StandardFonts.TimesRoman);
  const sansRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Contemporary editorial palette — warm archival ivory, obsidian ink, restrained antique gold
  const ivory = rgb(250 / 255, 249 / 255, 245 / 255);
  const hairline = rgb(224 / 255, 222 / 255, 214 / 255);
  const obsidian = rgb(17 / 255, 17 / 255, 17 / 255);
  const muted = rgb(95 / 255, 95 / 255, 95 / 255);
  const gold = rgb(189 / 255, 153 / 255, 83 / 255);
  const deepGold = rgb(138 / 255, 105 / 255, 47 / 255);

  // Clean archival background — zero ornamental box border
  page.drawRectangle({ x: 0, y: 0, width: A4_WIDTH, height: A4_HEIGHT, color: ivory });

  // Single refined top architectural gold accent rule
  page.drawLine({
    start: { x: 68, y: A4_HEIGHT - 54 },
    end: { x: A4_WIDTH - 68, y: A4_HEIGHT - 54 },
    thickness: 0.75,
    color: hairline,
  });
  page.drawLine({
    start: { x: 68, y: A4_HEIGHT - 54 },
    end: { x: 146, y: A4_HEIGHT - 54 },
    thickness: 2,
    color: gold,
  });

  // Authentic all-gold MERITWISE logo mark + oversized subtle right-edge watermark
  const logoPath = path.join(process.cwd(), "public", "brand", "logo-gold.png");
  if (fs.existsSync(logoPath)) {
    const logoBytes = fs.readFileSync(logoPath);
    const logoImg = await pdf.embedPng(logoBytes);

    page.drawImage(logoImg, {
      x: A4_WIDTH - 340,
      y: 120,
      width: 390,
      height: 236,
      opacity: 0.045,
    });

    page.drawImage(logoImg, {
      x: 68,
      y: A4_HEIGHT - 112,
      width: 52,
      height: 31.5,
    });
  }

  // Brand wordmark
  page.drawText("MERITWISE", {
    x: 132,
    y: A4_HEIGHT - 101,
    size: 13.5,
    font: sansBold,
    color: obsidian,
  });

  // Document classification (top right)
  const docLabel = "CERTIFICATE OF COMPLETION";
  const docW = sansBold.widthOfTextAtSize(docLabel, 8.5);
  page.drawText(docLabel, {
    x: A4_WIDTH - 68 - docW,
    y: A4_HEIGHT - 99,
    size: 8.5,
    font: sansBold,
    color: deepGold,
  });

  // Lead-in line
  page.drawText("This certifies that", {
    x: 68,
    y: A4_HEIGHT - 190,
    size: 13,
    font: sansRegular,
    color: muted,
  });

  // Strong recipient name typography (primary focal element)
  const safeName = input.recipientName.trim() || "Recipient Name";
  let nameSize = 46;
  if (safeName.length > 24) nameSize = 38;
  if (safeName.length > 34) nameSize = 30;
  const nameLines = wrapTextLines(safeName, A4_WIDTH - 190, (s) =>
    serifBold.widthOfTextAtSize(s, nameSize)
  );
  let curY = A4_HEIGHT - 246;
  for (const line of nameLines.slice(0, 2)) {
    page.drawText(line, {
      x: 68,
      y: curY,
      size: nameSize,
      font: serifBold,
      color: obsidian,
    });
    curY -= nameSize + 6;
  }

  // Crisp short gold rule anchoring the name
  page.drawLine({
    start: { x: 68, y: curY + 12 },
    end: { x: 164, y: curY + 12 },
    thickness: 1.5,
    color: gold,
  });

  // Completion statement
  page.drawText("has completed the required curriculum and passed the assessment for", {
    x: 68,
    y: curY - 18,
    size: 13,
    font: sansRegular,
    color: muted,
  });

  // Course title (secondary focal element)
  const courseSize = input.courseTitle.length > 42 ? 22 : 27;
  const courseLines = wrapTextLines(input.courseTitle, A4_WIDTH - 220, (s) =>
    sansBold.widthOfTextAtSize(s, courseSize)
  );
  let cyCourse = curY - 54;
  for (const line of courseLines.slice(0, 2)) {
    page.drawText(line, {
      x: 68,
      y: cyCourse,
      size: courseSize,
      font: sansBold,
      color: obsidian,
    });
    cyCourse -= courseSize + 6;
  }

  if (input.classification) {
    page.drawText(`Awarded with ${input.classification}`, {
      x: 68,
      y: cyCourse - 8,
      size: 10.5,
      font: sansBold,
      color: deepGold,
    });
    cyCourse -= 22;
  }

  if (input.skills && input.skills.length > 0) {
    page.drawText(input.skills.slice(0, 5).join("  ·  "), {
      x: 68,
      y: cyCourse - 10,
      size: 9.5,
      font: serifRegular,
      color: muted,
    });
  }

  // Bottom horizontal hairline anchor
  page.drawLine({
    start: { x: 68, y: 148 },
    end: { x: A4_WIDTH - 68, y: 148 },
    thickness: 0.75,
    color: hairline,
  });

  // Metadata column 1: Issue Date & Credential ID
  const dateLabel = formatDateIST(input.issuedAtIso, false);
  page.drawText("ISSUED", { x: 68, y: 120, size: 7.5, font: sansBold, color: deepGold });
  page.drawText(dateLabel, { x: 68, y: 104, size: 10.5, font: sansRegular, color: obsidian });

  page.drawText("CREDENTIAL ID", { x: 68, y: 80, size: 7.5, font: sansBold, color: deepGold });
  page.drawText(input.isSample ? "NOT ISSUED" : input.credentialCode, {
    x: 68,
    y: 64,
    size: 10.5,
    font: sansBold,
    color: obsidian,
  });

  // Metadata column 2: Authorized signature
  const sigName = input.signerName || "Academic Board";
  const sigTitle = input.signerTitle || "MERITWISE";
  page.drawLine({
    start: { x: 300, y: 94 },
    end: { x: 470, y: 94 },
    thickness: 0.75,
    color: obsidian,
  });
  page.drawText(sigName, { x: 300, y: 78, size: 10.5, font: serifBold, color: obsidian });
  page.drawText(sigTitle, { x: 300, y: 64, size: 8.5, font: sansRegular, color: muted });

  // Metadata column 3: Embossed gold seal
  page.drawCircle({
    x: A4_WIDTH - 210,
    y: 92,
    size: 30,
    borderColor: gold,
    borderWidth: 1.4,
    color: ivory,
  });
  page.drawCircle({
    x: A4_WIDTH - 210,
    y: 92,
    size: 23,
    borderColor: deepGold,
    borderWidth: 0.65,
  });
  const sealTxt = "VERIFIED";
  const sealW = sansBold.widthOfTextAtSize(sealTxt, 6);
  page.drawText(sealTxt, {
    x: A4_WIDTH - 210 - sealW / 2,
    y: 90,
    size: 6,
    font: sansBold,
    color: deepGold,
  });

  // Metadata column 4: QR verification (only for genuine issued credentials)
  if (input.isSample) {
    const stamp = "SAMPLE";
    const stampW = sansBold.widthOfTextAtSize(stamp, 58);
    page.drawText(stamp, {
      x: A4_WIDTH / 2 - stampW / 2,
      y: A4_HEIGHT / 2 - 20,
      size: 58,
      font: sansBold,
      color: deepGold,
      opacity: 0.14,
    });
    page.drawRectangle({
      x: A4_WIDTH - 138,
      y: 60,
      width: 68,
      height: 68,
      borderColor: hairline,
      borderWidth: 0.9,
      color: ivory,
    });
    const noQr = "NOT ISSUED";
    const nqW = sansBold.widthOfTextAtSize(noQr, 6.2);
    page.drawText(noQr, {
      x: A4_WIDTH - 104 - nqW / 2,
      y: 92,
      size: 6.2,
      font: sansBold,
      color: deepGold,
    });
  } else {
    const verifyUrl = `${PRODUCTION_ORIGIN}/verify/${encodeURIComponent(input.credentialCode)}`;
    const qrPng = await QRCode.toBuffer(verifyUrl, {
      type: "png",
      width: 240,
      margin: 2,
      color: { dark: "#111111", light: "#FAF9F5" },
    });
    const qrImg = await pdf.embedPng(qrPng);
    page.drawImage(qrImg, {
      x: A4_WIDTH - 138,
      y: 60,
      width: 70,
      height: 70,
    });
    const vtxt = "Verify online";
    const vw = sansRegular.widthOfTextAtSize(vtxt, 7.2);
    page.drawText(vtxt, {
      x: A4_WIDTH - 103 - vw / 2,
      y: 48,
      size: 7.2,
      font: sansRegular,
      color: muted,
    });
  }

  return pdf.save();
}
