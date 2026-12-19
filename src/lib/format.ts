/**
 * India-first formatting helpers for MERITWISE.
 * - Money: integer paise, INR currency, en-IN Indian grouping.
 * - Time: stored UTC, displayed & grouped in Asia/Kolkata (IST, UTC+05:30).
 * - Fiscal year: April 1 to March 31.
 */

export const IST_TIME_ZONE = "Asia/Kolkata";
export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const indianNumberFormatter = new Intl.NumberFormat("en-IN");

export function formatINR(paise: number, options?: { showPaise?: boolean }): string {
  const safePaise = Math.round(Number.isFinite(paise) ? paise : 0);
  const rupees = safePaise / 100;
  if (options?.showPaise || safePaise % 100 !== 0) {
    return inrFormatter.format(rupees);
  }
  return inrWholeFormatter.format(rupees);
}

export function formatNumberIN(value: number): string {
  return indianNumberFormatter.format(value);
}

export function formatDateIST(input: string | Date, includeTime = false): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "—";
  const datePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
  if (!includeTime) return datePart;
  const timePart = new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${datePart}, ${timePart} IST`;
}

/**
 * Returns YYYY-MM-DD in Asia/Kolkata (IST) for any UTC timestamp.
 * Handles midnight IST boundary accurately (e.g. 18:30 UTC is 00:00 IST next day).
 */
export function toISTDayKey(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/**
 * Returns Indian April–March fiscal year label, e.g. "FY 2026-27".
 */
export function getIndianFiscalYear(input: string | Date): string {
  const dayKey = toISTDayKey(input);
  const [yStr, mStr] = dayKey.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  const startYear = month >= 4 ? year : year - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, "0");
  return `FY ${startYear}-${endShort}`;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  return `${secs}s`;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/**
 * Floors a 0..1 progress fraction to 1 decimal percentage (e.g. 0.525 -> "52.5%").
 * Never rounds a pending value up to 100%.
 */
export function formatProgressPercent(fraction: number): string {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0));
  const pct = Math.floor(clamped * 1000 + 1e-9) / 10;
  return `${pct.toFixed(1)}%`;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}
