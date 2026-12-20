import QRCode from "qrcode";
import jsQR from "jsqr";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

/**
 * Custom-branded MERITWISE verification QR engine.
 * - Executes 100% locally using `qrcode` + `jsqr` (zero external APIs or subscriptions).
 * - Error correction level H (30% codeword recovery), minimum 4-module quiet zone.
 * - Original MERITWISE symbol (black #111111 + signature champagne-gold dot #BD9953)
 *   centered inside a small white isolation zone (logo width <= 15% of QR matrix).
 * - Subtly rounded black data modules using pure quadratic-curve vector paths
 *   (compatible with both browser SVG and pdf-lib drawSvgPath).
 * - Automatically decodes and validates every branded QR against its canonical URL
 *   via jsQR; falls back automatically to a conventional high-contrast EC-H QR if
 *   branded validation ever fails.
 */

export const QR_ERROR_CORRECTION = "H" as const;
export const QR_QUIET_ZONE_MODULES = 4;
export const QR_LOGO_MAX_WIDTH_RATIO = 0.148; // Strictly <= 15% of QR matrix width
export const QR_GOLD_ACCENT = "#BD9953";
export const QR_INK_COLOR = "#111111";

// Official MERITWISE symbol geometry without wordmark (viewBox 0 0 560 340)
export const MERITWISE_LOGO_MAIN_PATH =
  "M10 330 194 57Q213 28 250 28H320L221 176C180 247 262 277 306 212L378 104H485L423 201C392 261 445 289 506 245C427 355 322 311 324 234C286 295 198 325 168 244L132 298Q110 330 70 330Z";
export const MERITWISE_LOGO_DOT_PATH = "M390 87 427 32Q442 9 477 9H548L495 87Z";
export const MERITWISE_LOGO_VB_W = 560;
export const MERITWISE_LOGO_VB_H = 340;

export function buildCanonicalVerifyUrl(publicCode: string): string {
  const normalized = publicCode.trim().toUpperCase();
  return `${PRODUCTION_ORIGIN}/verify/${encodeURIComponent(normalized)}`;
}

export interface QrLogoBox {
  /** Logo mark bounding box in total-module coordinates (including quiet zone). */
  logoX: number;
  logoY: number;
  logoW: number;
  logoH: number;
  /** White isolation cushion bounding box in total-module coordinates. */
  padX: number;
  padY: number;
  padW: number;
  padH: number;
  padRx: number;
}

export interface BrandedQrVectorData {
  url: string;
  mode: "branded" | "fallback_conventional";
  validated: boolean;
  decodedText: string | null;
  errorCorrectionLevel: "H";
  moduleCount: number;
  quietZone: number;
  totalModules: number;
  /** Combined pure-vector SVG path (quadratic curves only — safe for SVG and pdf-lib). */
  modulesPath: string;
  /** Backward-compatible alias for consumers reading svgPath. */
  svgPath: string;
  logoBox: QrLogoBox | null;
  /** Complete standalone vector SVG string with gold frame and white background. */
  svgMarkup: string;
}

function isFinderModule(r: number, c: number, n: number): boolean {
  const topLeft = r < 7 && c < 7;
  const topRight = r < 7 && c >= n - 7;
  const bottomLeft = r >= n - 7 && c < 7;
  return topLeft || topRight || bottomLeft;
}

function isFinderSeparator(r: number, c: number, n: number): boolean {
  const tl = r <= 7 && c <= 7 && !isFinderModule(r, c, n);
  const tr = r <= 7 && c >= n - 8 && !isFinderModule(r, c, n);
  const bl = r >= n - 8 && c <= 7 && !isFinderModule(r, c, n);
  return tl || tr || bl;
}

function isTimingModule(r: number, c: number): boolean {
  return r === 6 || c === 6;
}

/**
 * Pure quadratic-curve rounded rectangle path (no SVG `A` arcs) for universal
 * rendering in both SVG and pdf-lib `drawSvgPath`.
 */
function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  const f = (v: number) => Number(v.toFixed(3));
  return (
    `M${f(x + rr)} ${f(y)}` +
    `L${f(x + w - rr)} ${f(y)}` +
    `Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + rr)}` +
    `L${f(x + w)} ${f(y + h - rr)}` +
    `Q${f(x + w)} ${f(y + h)} ${f(x + w - rr)} ${f(y + h)}` +
    `L${f(x + rr)} ${f(y + h)}` +
    `Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - rr)}` +
    `L${f(x)} ${f(y + rr)}` +
    `Q${f(x)} ${f(y)} ${f(x + rr)} ${f(y)}Z`
  );
}

function squareFinderPath(ox: number, oy: number): string {
  // High-contrast crisp 7x7 outer ring + 3x3 inner dot using evenodd or separate rects
  // Using two explicit CW/CCW subpaths keeps fill solid even under nonzero winding rule!
  const outer = `M${ox} ${oy}h7v7h-7z`;
  const innerCutout = `M${ox + 1} ${oy + 1}v5h5v-5z`;
  const center = `M${ox + 2} ${oy + 2}h3v3h-3z`;
  return `${outer}${innerCutout}${center}`;
}

function computeLogoBox(moduleCount: number, quietZone: number): QrLogoBox {
  const logoW = moduleCount * QR_LOGO_MAX_WIDTH_RATIO; // ~14.8% of QR matrix
  const logoH = logoW * (MERITWISE_LOGO_VB_H / MERITWISE_LOGO_VB_W);
  const total = moduleCount + quietZone * 2;
  const cx = total / 2;
  const cy = total / 2;
  // Tight white isolation cushion (~1.1 modules margin) protects symbol clarity
  const marginX = 1.1;
  const marginY = 0.95;
  const padW = logoW + marginX * 2;
  const padH = logoH + marginY * 2;
  return {
    logoX: cx - logoW / 2,
    logoY: cy - logoH / 2,
    logoW,
    logoH,
    padX: cx - padW / 2,
    padY: cy - padH / 2,
    padW,
    padH,
    padRx: 0.9,
  };
}

function overlapsBox(
  r: number,
  c: number,
  quietZone: number,
  box: QrLogoBox | null
): boolean {
  if (!box) return false;
  const mx = c + quietZone;
  const my = r + quietZone;
  return (
    mx + 1 > box.padX &&
    mx < box.padX + box.padW &&
    my + 1 > box.padY &&
    my < box.padY + box.padH
  );
}

/**
 * Pure-JS local QR rasterizer + jsQR decoder validation (zero Canvas/Chromium dependency).
 * Models rounded data modules and the centered white isolation cutout directly.
 */
function decodeAndValidateMatrix(params: {
  moduleCount: number;
  quietZone: number;
  isDark: (r: number, c: number) => boolean;
  logoBox: QrLogoBox | null;
  rounded: boolean;
  expectedUrl: string;
}): { ok: boolean; decodedText: string | null } {
  const { moduleCount, quietZone, isDark, logoBox, rounded, expectedUrl } = params;
  const total = moduleCount + quietZone * 2;
  const pxPerMod = 6;
  const size = total * pxPerMod;
  const rgba = new Uint8ClampedArray(size * size * 4);
  rgba.fill(255); // Solid white background + quiet zone

  const modCornerR = rounded ? 0.26 * pxPerMod : 0;

  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (!isDark(r, c)) continue;
      const inFunctional = isFinderModule(r, c, moduleCount) || isTimingModule(r, c);
      if (!inFunctional && overlapsBox(r, c, quietZone, logoBox)) continue;

      const x0 = (c + quietZone) * pxPerMod;
      const y0 = (r + quietZone) * pxPerMod;
      const useRound = rounded && !inFunctional;

      for (let py = 0; py < pxPerMod; py++) {
        for (let px = 0; px < pxPerMod; px++) {
          let filled = true;
          if (useRound && modCornerR > 0) {
            const dx = Math.max(modCornerR - (px + 0.5), px + 0.5 - (pxPerMod - modCornerR), 0);
            const dy = Math.max(modCornerR - (py + 0.5), py + 0.5 - (pxPerMod - modCornerR), 0);
            if (dx * dx + dy * dy > modCornerR * modCornerR) {
              filled = false;
            }
          }
          if (!filled) continue;
          const idx = ((y0 + py) * size + (x0 + px)) * 4;
          rgba[idx] = 17;
          rgba[idx + 1] = 17;
          rgba[idx + 2] = 17;
          rgba[idx + 3] = 255;
        }
      }
    }
  }

  // Also paint the opaque white isolation box (plus dark center symbol mass proxy)
  if (logoBox) {
    const bx0 = Math.max(0, Math.floor(logoBox.padX * pxPerMod));
    const by0 = Math.max(0, Math.floor(logoBox.padY * pxPerMod));
    const bx1 = Math.min(size, Math.ceil((logoBox.padX + logoBox.padW) * pxPerMod));
    const by1 = Math.min(size, Math.ceil((logoBox.padY + logoBox.padH) * pxPerMod));
    for (let y = by0; y < by1; y++) {
      for (let x = bx0; x < bx1; x++) {
        const idx = (y * size + x) * 4;
        rgba[idx] = 255;
        rgba[idx + 1] = 255;
        rgba[idx + 2] = 255;
        rgba[idx + 3] = 255;
      }
    }
    // Paint dark proxy inside actual logo rect so occlusion matches real rendering
    const lx0 = Math.max(0, Math.floor(logoBox.logoX * pxPerMod));
    const ly0 = Math.max(0, Math.floor(logoBox.logoY * pxPerMod));
    const lx1 = Math.min(size, Math.ceil((logoBox.logoX + logoBox.logoW) * pxPerMod));
    const ly1 = Math.min(size, Math.ceil((logoBox.logoY + logoBox.logoH) * pxPerMod));
    for (let y = ly0; y < ly1; y++) {
      for (let x = lx0; x < lx1; x++) {
        const idx = (y * size + x) * 4;
        rgba[idx] = 17;
        rgba[idx + 1] = 17;
        rgba[idx + 2] = 17;
        rgba[idx + 3] = 255;
      }
    }
  }

  const decoded = jsQR(rgba, size, size, { inversionAttempts: "dontInvert" });
  const decodedText = decoded?.data ?? null;
  return { ok: decodedText === expectedUrl, decodedText };
}

function buildModulesPath(params: {
  moduleCount: number;
  quietZone: number;
  isDark: (r: number, c: number) => boolean;
  logoBox: QrLogoBox | null;
  rounded: boolean;
}): string {
  const { moduleCount, quietZone, isDark, logoBox, rounded } = params;
  const parts: string[] = [];

  if (rounded) {
    // 1. Crisp functional finder patterns (guaranteed instantaneous camera lock)
    parts.push(
      squareFinderPath(quietZone, quietZone),
      squareFinderPath(quietZone + moduleCount - 7, quietZone),
      squareFinderPath(quietZone, quietZone + moduleCount - 7)
    );
    // 2. Data, timing & alignment modules with subtle rounded corners
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (!isDark(r, c)) continue;
        if (isFinderModule(r, c, moduleCount) || isFinderSeparator(r, c, moduleCount)) continue;
        if (!isTimingModule(r, c) && overlapsBox(r, c, quietZone, logoBox)) continue;
        if (isTimingModule(r, c)) {
          parts.push(`M${c + quietZone} ${r + quietZone}h1v1h-1z`);
        } else {
          parts.push(roundedRectPath(c + quietZone + 0.03, r + quietZone + 0.03, 0.94, 0.94, 0.27));
        }
      }
    }
  } else {
    // Conventional run-length high-contrast square modules (fallback)
    for (let r = 0; r < moduleCount; r++) {
      let runStart = -1;
      for (let c = 0; c <= moduleCount; c++) {
        const dark = c < moduleCount && isDark(r, c);
        if (dark && runStart === -1) {
          runStart = c;
        } else if (!dark && runStart !== -1) {
          const len = c - runStart;
          parts.push(`M${runStart + quietZone} ${r + quietZone}h${len}v1h-${len}z`);
          runStart = -1;
        }
      }
    }
  }

  return parts.join("");
}

function buildStandaloneSvg(
  totalModules: number,
  modulesPath: string,
  logoBox: QrLogoBox | null,
  url: string
): string {
  const logoSvg = logoBox
    ? `<rect x="${logoBox.padX.toFixed(2)}" y="${logoBox.padY.toFixed(2)}" width="${logoBox.padW.toFixed(2)}" height="${logoBox.padH.toFixed(2)}" rx="${logoBox.padRx.toFixed(2)}" fill="#FFFFFF"/>` +
      `<svg x="${logoBox.logoX.toFixed(2)}" y="${logoBox.logoY.toFixed(2)}" width="${logoBox.logoW.toFixed(2)}" height="${logoBox.logoH.toFixed(2)}" viewBox="0 0 ${MERITWISE_LOGO_VB_W} ${MERITWISE_LOGO_VB_H}">` +
      `<path fill="${QR_INK_COLOR}" d="${MERITWISE_LOGO_MAIN_PATH}"/>` +
      `<path fill="${QR_GOLD_ACCENT}" d="${MERITWISE_LOGO_DOT_PATH}"/>` +
      `</svg>`
    : "";

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalModules} ${totalModules}" role="img" aria-label="Verification QR code for ${url}">` +
    `<rect width="${totalModules}" height="${totalModules}" fill="#FFFFFF"/>` +
    `<rect x="0.35" y="0.35" width="${(totalModules - 0.7).toFixed(2)}" height="${(totalModules - 0.7).toFixed(2)}" fill="none" stroke="${QR_GOLD_ACCENT}" stroke-width="0.45"/>` +
    `<path fill="${QR_INK_COLOR}" d="${modulesPath}"/>` +
    logoSvg +
    `</svg>`
  );
}

/**
 * Generates and automatically decode-validates the custom-branded MERITWISE
 * verification QR code. Falls back automatically to a conventional high-contrast
 * EC-H QR code if branded validation fails.
 */
export function buildQrVectorData(
  publicCode: string,
  options?: { forceFallback?: boolean }
): BrandedQrVectorData {
  const url = buildCanonicalVerifyUrl(publicCode);
  const qr = QRCode.create(url, { errorCorrectionLevel: QR_ERROR_CORRECTION });
  const moduleCount = qr.modules.size;
  const data = qr.modules.data;
  const quietZone = QR_QUIET_ZONE_MODULES;
  const totalModules = moduleCount + quietZone * 2;

  const isDark = (row: number, col: number): boolean => {
    if (row < 0 || col < 0 || row >= moduleCount || col >= moduleCount) return false;
    return Boolean(data[row * moduleCount + col]);
  };

  if (!options?.forceFallback) {
    const logoBox = computeLogoBox(moduleCount, quietZone);
    const check = decodeAndValidateMatrix({
      moduleCount,
      quietZone,
      isDark,
      logoBox,
      rounded: true,
      expectedUrl: url,
    });
    if (check.ok) {
      const modulesPath = buildModulesPath({
        moduleCount,
        quietZone,
        isDark,
        logoBox,
        rounded: true,
      });
      return {
        url,
        mode: "branded",
        validated: true,
        decodedText: check.decodedText,
        errorCorrectionLevel: QR_ERROR_CORRECTION,
        moduleCount,
        quietZone,
        totalModules,
        modulesPath,
        svgPath: modulesPath,
        logoBox,
        svgMarkup: buildStandaloneSvg(totalModules, modulesPath, logoBox, url),
      };
    }
  }

  // Automatic fallback: conventional high-contrast EC-H QR code (no center cutout)
  const fallbackCheck = decodeAndValidateMatrix({
    moduleCount,
    quietZone,
    isDark,
    logoBox: null,
    rounded: false,
    expectedUrl: url,
  });
  const fallbackPath = buildModulesPath({
    moduleCount,
    quietZone,
    isDark,
    logoBox: null,
    rounded: false,
  });

  return {
    url,
    mode: "fallback_conventional",
    validated: fallbackCheck.ok,
    decodedText: fallbackCheck.decodedText,
    errorCorrectionLevel: QR_ERROR_CORRECTION,
    moduleCount,
    quietZone,
    totalModules,
    modulesPath: fallbackPath,
    svgPath: fallbackPath,
    logoBox: null,
    svgMarkup: buildStandaloneSvg(totalModules, fallbackPath, null, url),
  };
}
