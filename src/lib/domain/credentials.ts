import crypto from "node:crypto";
import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import { formatDateIST } from "@/lib/format";
import {
  MERITWISE_LOGO_DOT_PATH,
  MERITWISE_LOGO_MAIN_PATH,
  MERITWISE_LOGO_VB_W,
  buildQrVectorData,
} from "@/lib/domain/qr";

/**
 * Credential ID generator & A4 landscape vector PDF generator
 * faithful to the MERITWISE-Certificate.svg design master:
 * - Warm ivory wash (#FFFEFB -> #FAF1DF), thin antique-gold frame (#C5A76A)
 * - Asymmetric engraved guilloche wave ribbons on the right
 * - Authentic vector MERITWISE monogram + wordmark + AXIOMIS TECHNOLOGIES attribution
 * - Serif recipient name (never truncated; auto-wraps to 2 lines and reflows description/title)
 * - Guilloche circular MERITWISE COMPLETION gold seal on the right
 * - Local vector QR code (error correction Q, 4-module quiet zone, 27 mm printed size)
 *   positioned directly below the gold seal on solid #FFFFFF background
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
  isSample?: boolean;
}

// A4 landscape in PDF points (297 mm x 210 mm)
export const A4_WIDTH = 841.89;
export const A4_HEIGHT = 595.28;

// Design master SVG viewBox: 1200 x 848.48
const SVG_W = 1200;
const SCALE = A4_WIDTH / SVG_W; // ~0.701575 pt per SVG unit

// Convert SVG top-left coordinates to PDF bottom-left coordinates
const sx = (x: number) => x * SCALE;
const sy = (y: number) => A4_HEIGHT - y * SCALE;

// Official MERITWISE mark geometry (viewBox 0 0 560 340)
const LOGO_MAIN_PATH =
  "M10 330 194 57Q213 28 250 28H320L221 176C180 247 262 277 306 212L378 104H485L423 201C392 261 445 289 506 245C427 355 322 311 324 234C286 295 198 325 168 244L132 298Q110 330 70 330Z";
const LOGO_DOT_PATH = "M390 87 427 32Q442 9 477 9H548L495 87Z";

// QR printed size: exact 30 x 30 mm on A4 landscape
const MM_TO_PT = 72 / 25.4;
export const QR_PRINTED_SIZE_PT = 30 * MM_TO_PT; // 85.04 pt (~121.2 SVG units)

function sanitizeWinAnsi(text: string): string {
  // Replace common smart punctuation with safe WinAnsi equivalents & strip unsupported control chars
  return text
    .normalize("NFC")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wrapLines(text: string, maxWidth: number, font: PDFFont, size: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fitTextSize(
  text: string,
  font: PDFFont,
  maxWidth: number,
  initialSize: number,
  minSize: number,
  maxLines: number
): { size: number; lines: string[] } {
  let size = initialSize;
  while (size >= minSize) {
    const lines = wrapLines(text, maxWidth, font, size);
    const allFit = lines.every((l) => font.widthOfTextAtSize(l, size) <= maxWidth);
    if (lines.length <= maxLines && allFit) {
      return { size, lines };
    }
    size -= 1.5;
  }
  return { size: minSize, lines: wrapLines(text, maxWidth, font, minSize) };
}

function goldToneForWave(t: number) {
  // Smooth antique-gold shimmer matching the #metal SVG gradient
  const r = 175 + Math.sin(t * Math.PI * 2.2) * 32;
  const g = 136 + Math.sin(t * Math.PI * 2.2) * 28;
  const b = 68 + Math.sin(t * Math.PI * 2.2) * 22;
  return rgb(Math.min(1, r / 255), Math.min(1, g / 255), Math.min(1, b / 255));
}

export async function generateCertificatePdf(input: CertificatePdfInput): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(
    input.isSample
      ? "MERITWISE Certificate Preview"
      : `MERITWISE Certificate - ${input.recipientName}`
  );
  pdf.setAuthor("AXIOMIS TECHNOLOGIES / MERITWISE");
  pdf.setCreator("MERITWISE");
  pdf.setSubject("Certificate of Completion");

  const page = pdf.addPage([A4_WIDTH, A4_HEIGHT]);

  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const ivory = rgb(255 / 255, 254 / 255, 251 / 255);
  const frameGold = rgb(197 / 255, 167 / 255, 106 / 255); // #c5a76a
  const accentGold = rgb(184 / 255, 145 / 255, 72 / 255); // #b89148
  const titleGold = rgb(147 / 255, 107 / 255, 46 / 255); // #936b2e
  const sealGold = rgb(148 / 255, 105 / 255, 38 / 255); // #946926
  const sealDot = rgb(191 / 255, 153 / 255, 76 / 255); // #bf994c
  const labelGold = rgb(118 / 255, 98 / 255, 66 / 255); // #766242
  const dividerColor = rgb(213 / 255, 199 / 255, 172 / 255); // #d5c7ac
  const ink = rgb(25 / 255, 27 / 255, 25 / 255); // #191b19
  const muted = rgb(82 / 255, 79 / 255, 73 / 255); // #524f49
  const subtle = rgb(102 / 255, 94 / 255, 82 / 255); // #665e52
  const white = rgb(1, 1, 1);

  // 1. Warm ivory background wash (#FFFEFB -> #FAF1DF on the right half)
  page.drawRectangle({ x: 0, y: 0, width: A4_WIDTH, height: A4_HEIGHT, color: ivory });
  const washSteps = 28;
  const washStartX = A4_WIDTH * 0.52;
  const stripW = (A4_WIDTH - washStartX) / washSteps + 0.5;
  for (let i = 0; i < washSteps; i++) {
    const t = i / (washSteps - 1);
    page.drawRectangle({
      x: washStartX + i * ((A4_WIDTH - washStartX) / washSteps),
      y: 0,
      width: stripW,
      height: A4_HEIGHT,
      color: rgb(
        (255 - t * 5) / 255,
        (254 - t * 13) / 255,
        (251 - t * 28) / 255
      ),
    });
  }

  // 2. Asymmetric engraved guilloche wave ribbons (matching MERITWISE-Certificate.svg)
  for (let i = 0; i < 121; i++) {
    const d = `M${(750 + i * 4.3333).toFixed(1)} -5 C${(1360 - i * 3.5).toFixed(1)} ${(228 + i * 1.75).toFixed(1)} ${(490 + i * 6.4167).toFixed(1)} ${(465 - i * 1.4833).toFixed(1)} ${(1020 + i * 1.75).toFixed(1)} 858`;
    page.drawSvgPath(d, {
      x: 0,
      y: A4_HEIGHT,
      scale: SCALE,
      borderColor: goldToneForWave(i / 120),
      borderWidth: 0.94 * SCALE,
      borderOpacity: 0.42,
    });
  }
  for (let i = 0; i < 86; i++) {
    const d = `M1210 ${(90 + i * 5.3529).toFixed(1)} C${(820 + i * 2.3529).toFixed(1)} ${(300 + i * 4.5882).toFixed(1)} ${(1190 - i * 2.9412).toFixed(1)} ${(650 + i * 1.4118).toFixed(1)} ${(630 + i * 6.0).toFixed(1)} 855`;
    page.drawSvgPath(d, {
      x: 0,
      y: A4_HEIGHT,
      scale: SCALE,
      borderColor: goldToneForWave(0.35 + i / 100),
      borderWidth: 0.94 * SCALE,
      borderOpacity: 0.42,
    });
  }

  // 3. Thin antique-gold outer frame
  page.drawRectangle({
    x: sx(23),
    y: sy(23 + 802),
    width: sx(1154),
    height: sx(802),
    borderColor: frameGold,
    borderWidth: 0.85 * SCALE,
  });

  // 4. Top-left authentic vector MERITWISE mark & wordmark
  const markScale = (71 / 560) * SCALE;
  page.drawSvgPath(LOGO_MAIN_PATH, {
    x: sx(80),
    y: sy(73),
    scale: markScale,
    color: ink,
  });
  page.drawSvgPath(LOGO_DOT_PATH, {
    x: sx(80),
    y: sy(73),
    scale: markScale,
    color: sealDot,
  });
  page.drawText("MERITWISE", {
    x: sx(165),
    y: sy(104),
    size: 28 * SCALE,
    font: sansBold,
    color: ink,
  });
  page.drawText("A PRODUCT OF AXIOMIS TECHNOLOGIES", {
    x: sx(81),
    y: sy(147),
    size: 11.5 * SCALE,
    font: sans,
    color: rgb(98 / 255, 89 / 255, 76 / 255),
  });

  // 5. Title: "Certificate of Completion"
  const certWord = "Certificate ";
  const certW = serif.widthOfTextAtSize(certWord, 79 * SCALE);
  page.drawText(certWord, {
    x: sx(77),
    y: sy(266),
    size: 79 * SCALE,
    font: serif,
    color: ink,
  });
  page.drawText("of Completion", {
    x: sx(77) + certW - 3,
    y: sy(266),
    size: 79 * SCALE,
    font: serifItalic,
    color: titleGold,
  });

  // Thick short antique-gold rule below title
  page.drawLine({
    start: { x: sx(82), y: sy(307) },
    end: { x: sx(164), y: sy(307) },
    thickness: 3 * SCALE,
    color: accentGold,
  });

  // 6. Left-column recipient name, description, and course title (dynamic reflow above divider)
  const leftColMaxW = sx(715);
  page.drawText("PRESENTED TO", {
    x: sx(82),
    y: sy(360),
    size: 14 * SCALE,
    font: sansBold,
    color: rgb(114 / 255, 97 / 255, 69 / 255),
  });

  const safeName = sanitizeWinAnsi(input.recipientName) || "Learner";
  const fittedName = fitTextSize(safeName, serif, leftColMaxW, 70 * SCALE, 28 * SCALE, 2);
  let cursorY = sy(446);
  for (let i = 0; i < fittedName.lines.length; i++) {
    page.drawText(fittedName.lines[i]!, {
      x: sx(79),
      y: cursorY,
      size: fittedName.size,
      font: serif,
      color: ink,
    });
    if (i < fittedName.lines.length - 1) {
      cursorY -= fittedName.size * 1.08;
    }
  }

  const descY = cursorY - 40 * SCALE;
  page.drawText("for completing the required lessons and passing the final assessment in", {
    x: sx(82),
    y: descY,
    size: 20.5 * SCALE,
    font: sans,
    color: muted,
  });

  const safeCourse = sanitizeWinAnsi(input.courseTitle) || "MERITWISE Course";
  const fittedCourse = fitTextSize(safeCourse, sansBold, leftColMaxW, 36 * SCALE, 20 * SCALE, 2);
  let courseY = descY - 46 * SCALE;
  for (let i = 0; i < fittedCourse.lines.length; i++) {
    page.drawText(fittedCourse.lines[i]!, {
      x: sx(80),
      y: courseY,
      size: fittedCourse.size,
      font: sansBold,
      color: ink,
    });
    courseY -= fittedCourse.size * 1.15;
  }

  // 7. Right-column Guilloche MERITWISE COMPLETION Gold Seal (positioned above the QR code)
  const sealX = sx(982);
  const sealY = sy(392);
  const sealRScale = 0.90 * SCALE;

  page.drawCircle({
    x: sealX,
    y: sealY,
    size: 115 * sealRScale,
    color: rgb(255 / 255, 251 / 255, 241 / 255),
  });
  // Draw 60 delicate rotated rosette ellipses using vector path approximations
  for (let i = 0; i < 60; i++) {
    const rad = (i * 3 * Math.PI) / 180;
    const rx = 78 * sealRScale;
    const ry = 111 * sealRScale;
    const pts: string[] = [];
    for (let s = 0; s <= 24; s++) {
      const a = (s / 24) * Math.PI * 2;
      const ex = rx * Math.cos(a);
      const ey = ry * Math.sin(a);
      const rotX = ex * Math.cos(rad) - ey * Math.sin(rad);
      const rotY = ex * Math.sin(rad) + ey * Math.cos(rad);
      pts.push(`${s === 0 ? "M" : "L"}${(sealX + rotX).toFixed(2)} ${(A4_HEIGHT - (sealY + rotY)).toFixed(2)}`);
    }
    page.drawSvgPath(`${pts.join(" ")} Z`, {
      x: 0,
      y: A4_HEIGHT,
      borderColor: goldToneForWave(i / 60),
      borderWidth: 0.72 * SCALE,
      borderOpacity: 0.58,
    });
  }
  page.drawCircle({
    x: sealX,
    y: sealY,
    size: 83 * sealRScale,
    color: rgb(255 / 255, 249 / 255, 233 / 255),
    borderColor: rgb(162 / 255, 123 / 255, 54 / 255),
    borderWidth: 0.9 * SCALE,
  });
  page.drawCircle({
    x: sealX,
    y: sealY,
    size: 55 * sealRScale,
    borderColor: rgb(181 / 255, 139 / 255, 68 / 255),
    borderWidth: 0.7 * SCALE,
  });
  // Side dots & seal captions
  page.drawCircle({ x: sealX - 68 * sealRScale, y: sealY, size: 2.2 * sealRScale, color: sealGold });
  page.drawCircle({ x: sealX + 68 * sealRScale, y: sealY, size: 2.2 * sealRScale, color: sealGold });
  const topSealTxt = "MERITWISE";
  const topSealW = sansBold.widthOfTextAtSize(topSealTxt, 8.2 * SCALE);
  page.drawText(topSealTxt, {
    x: sealX - topSealW / 2,
    y: sealY + 61 * sealRScale,
    size: 8.2 * SCALE,
    font: sansBold,
    color: rgb(130 / 255, 94 / 255, 33 / 255),
  });
  const botSealTxt = "COMPLETION";
  const botSealW = sansBold.widthOfTextAtSize(botSealTxt, 7.6 * SCALE);
  page.drawText(botSealTxt, {
    x: sealX - botSealW / 2,
    y: sealY - 68 * sealRScale,
    size: 7.6 * SCALE,
    font: sansBold,
    color: rgb(130 / 255, 94 / 255, 33 / 255),
  });
  // Authentic gold monogram centered inside seal
  const innerMarkW = 80 * sealRScale;
  const innerMarkScale = innerMarkW / 560;
  const innerMarkH = 340 * innerMarkScale;
  page.drawSvgPath(LOGO_MAIN_PATH, {
    x: sealX - innerMarkW / 2,
    y: sealY + innerMarkH / 2,
    scale: innerMarkScale,
    color: sealGold,
  });
  page.drawSvgPath(LOGO_DOT_PATH, {
    x: sealX - innerMarkW / 2,
    y: sealY + innerMarkH / 2,
    scale: innerMarkScale,
    color: sealDot,
  });

  // 8. Metadata divider & row (Issue Date, Credential ID, Issued By)
  page.drawLine({
    start: { x: sx(82), y: sy(656) },
    end: { x: sx(820), y: sy(656) },
    thickness: 0.9 * SCALE,
    color: dividerColor,
  });

  const dateLabel = formatDateIST(input.issuedAtIso, false);
  const displayCode = input.isSample ? "NOT ISSUED" : input.credentialCode.toUpperCase();

  page.drawText("ISSUE DATE", { x: sx(82), y: sy(696), size: 12 * SCALE, font: sansBold, color: labelGold });
  page.drawText("CREDENTIAL ID", { x: sx(292), y: sy(696), size: 12 * SCALE, font: sansBold, color: labelGold });
  page.drawText("ISSUED BY", { x: sx(548), y: sy(696), size: 12 * SCALE, font: sansBold, color: labelGold });

  page.drawText(dateLabel, { x: sx(82), y: sy(730), size: 17 * SCALE, font: sans, color: ink });
  page.drawText(displayCode, { x: sx(292), y: sy(730), size: 17 * SCALE, font: sans, color: ink });
  page.drawText("AXIOMIS TECHNOLOGIES", { x: sx(548), y: sy(730), size: 17 * SCALE, font: sans, color: ink });

  // 9. Bottom canonical URL line (NO preview claim on genuine issued documents)
  const footerLine = input.isSample
    ? "meritwise.in  |  DESIGN PREVIEW ONLY  /  NO CREDENTIAL ISSUED"
    : `https://meritwise.in/verify/${encodeURIComponent(input.credentialCode.toUpperCase())}`;
  page.drawText(footerLine, {
    x: sx(82),
    y: sy(792),
    size: 13 * SCALE,
    font: sans,
    color: subtle,
  });

  // 10. Bottom-right Custom-Branded Verification QR Code — 30 x 30 mm, EC-H, 4-module quiet zone, jsQR-validated
  const qrSize = QR_PRINTED_SIZE_PT; // 30 mm = 85.04 pt
  const qrX = sealX - qrSize / 2;
  const qrY = sy(750); // Directly below the gold seal with generous clearance above the frame
  const champagneGold = rgb(189 / 255, 153 / 255, 83 / 255); // #BD9953

  if (input.isSample) {
    // Internal test preview only — never renders a scannable credential QR
    page.drawRectangle({
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
      color: white,
      borderColor: champagneGold,
      borderWidth: 0.75,
    });
    const txt = "NOT ISSUED";
    const tw = sansBold.widthOfTextAtSize(txt, 7);
    page.drawText(txt, {
      x: qrX + (qrSize - tw) / 2,
      y: qrY + qrSize / 2 - 2.5,
      size: 7,
      font: sansBold,
      color: labelGold,
    });
  } else {
    const qrData = buildQrVectorData(input.credentialCode);
    if (!qrData.validated) {
      throw new Error(`QR validation failed for credential ${input.credentialCode}`);
    }

    const capPadBottom = 25;
    // Solid white backing card + thin champagne-gold (#BD9953) outer frame around QR & caption
    page.drawRectangle({
      x: qrX,
      y: qrY - capPadBottom,
      width: qrSize,
      height: qrSize + capPadBottom,
      color: white,
    });
    // Thin champagne-gold outer frame strictly framing the 30x30 mm QR box
    page.drawRectangle({
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
      borderColor: champagneGold,
      borderWidth: 0.85,
    });

    const modPt = qrSize / qrData.totalModules;
    // Render pure-vector QR modules (rounded data modules + crisp finder patterns, or fallback squares)
    page.drawSvgPath(qrData.modulesPath, {
      x: qrX,
      y: qrY + qrSize,
      scale: modPt,
      color: ink,
    });

    // Centered original MERITWISE symbol (black body + #BD9953 dot) inside white isolation area
    if (qrData.logoBox) {
      const lb = qrData.logoBox;
      page.drawRectangle({
        x: qrX + lb.padX * modPt,
        y: qrY + qrSize - (lb.padY + lb.padH) * modPt,
        width: lb.padW * modPt,
        height: lb.padH * modPt,
        color: white,
      });
      const logoScale = (lb.logoW * modPt) / MERITWISE_LOGO_VB_W;
      const logoTopY = qrY + qrSize - lb.logoY * modPt;
      const logoLeftX = qrX + lb.logoX * modPt;
      page.drawSvgPath(MERITWISE_LOGO_MAIN_PATH, {
        x: logoLeftX,
        y: logoTopY,
        scale: logoScale,
        color: ink,
      });
      page.drawSvgPath(MERITWISE_LOGO_DOT_PATH, {
        x: logoLeftX,
        y: logoTopY,
        scale: logoScale,
        color: champagneGold,
      });
    }

    // Caption directly below QR code: "SCAN TO VERIFY" + meritwise.in/verify
    const cap1 = "SCAN TO VERIFY";
    const cap1W = sansBold.widthOfTextAtSize(cap1, 6.9);
    page.drawText(cap1, {
      x: sealX - cap1W / 2,
      y: qrY - 10.5,
      size: 6.9,
      font: sansBold,
      color: ink,
    });
    const cap2 = "meritwise.in/verify";
    const cap2W = sans.widthOfTextAtSize(cap2, 6.3);
    page.drawText(cap2, {
      x: sealX - cap2W / 2,
      y: qrY - 19.5,
      size: 6.3,
      font: sans,
      color: subtle,
    });
  }

  return pdf.save();
}
