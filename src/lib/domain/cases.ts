import crypto from "node:crypto";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Generates a high-entropy private access key shown ONCE to guest requesters.
 * Only its SHA-256 hash is ever persisted in Supabase.
 */
export function generateCaseAccessKey(): { raw: string; hash: string } {
  const raw = `MWK-${crypto.randomBytes(12).toString("base64url")}`;
  return { raw, hash: hashCaseAccessKey(raw) };
}

export function hashCaseAccessKey(raw: string): string {
  return crypto.createHash("sha256").update(raw.trim(), "utf8").digest("hex");
}

export function verifyCaseAccessKey(raw: string, expectedHash: string): boolean {
  if (!raw || !expectedHash) return false;
  const a = Buffer.from(hashCaseAccessKey(raw), "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Computes consumer grievance statutory deadlines in IST (Asia/Kolkata):
 * - Acknowledgement: +48 elapsed hours
 * - Redressal: +1 calendar month in IST (clamping month-end properly, e.g., Jan 31 -> Feb 28/29)
 */
export function computeGrievanceDeadlines(receiptUtc: Date = new Date()): {
  receiptIso: string;
  ackDeadlineIso: string;
  redressDeadlineIso: string;
} {
  const ackMs = receiptUtc.getTime() + 48 * 60 * 60 * 1000;

  const istNow = new Date(receiptUtc.getTime() + IST_OFFSET_MS);
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();
  const hours = istNow.getUTCHours();
  const minutes = istNow.getUTCMinutes();
  const seconds = istNow.getUTCSeconds();

  const targetMonth = month + 1;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = targetMonth % 12;
  const lastDayOfTarget = new Date(Date.UTC(targetYear, normalizedMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTarget);

  const redressIstMs = Date.UTC(targetYear, normalizedMonth, clampedDay, hours, minutes, seconds);
  const redressUtc = new Date(redressIstMs - IST_OFFSET_MS);

  return {
    receiptIso: receiptUtc.toISOString(),
    ackDeadlineIso: new Date(ackMs).toISOString(),
    redressDeadlineIso: redressUtc.toISOString(),
  };
}

/**
 * Checks whether free text looks like it contains payment secrets (card numbers, CVV, OTP, UPI PIN).
 */
export function containsPaymentSecret(input: string): boolean {
  if (!input) return false;
  // 13-19 contiguous digits (or grouped in 4s) resembling a card PAN
  const digitsOnly = input.replace(/[\s-]/g, "");
  if (/\d{13,19}/.test(digitsOnly)) return true;
  if (/\b(cvv|cvc|upi\s*pin|otp)\s*[:=#]?\s*\d{3,8}\b/i.test(input)) return true;
  return false;
}
