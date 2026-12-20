import QRCode from "qrcode";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

/**
 * Local vector QR generation for MERITWISE certificates.
 * - Uses the local `qrcode` npm package (zero external QR APIs or subscriptions).
 * - Encodes strictly the canonical public verification URL (zero personal data).
 * - Error correction level Q, minimum 4-module quiet zone.
 */

export const QR_ERROR_CORRECTION = "Q" as const;
export const QR_QUIET_ZONE_MODULES = 4;

export function buildCanonicalVerifyUrl(publicCode: string): string {
  const normalized = publicCode.trim().toUpperCase();
  return `${PRODUCTION_ORIGIN}/verify/${encodeURIComponent(normalized)}`;
}

export interface QrVectorData {
  url: string;
  moduleCount: number;
  quietZone: number;
  totalModules: number;
  svgPath: string;
  isDark: (row: number, col: number) => boolean;
}

export function buildQrVectorData(publicCode: string): QrVectorData {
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

  // Run-length encoded horizontal rectangles keep SVG & PDF paths crisp and compact
  const parts: string[] = [];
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

  return {
    url,
    moduleCount,
    quietZone,
    totalModules,
    svgPath: parts.join(""),
    isDark,
  };
}
