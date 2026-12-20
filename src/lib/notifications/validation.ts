import { z } from "zod";

/**
 * Validates strictly safe relative internal application paths.
 * Rejects external origins, protocol-relative URLs, encoded slashes/backslashes,
 * javascript: URIs, and private/admin/checkout traps.
 */
export function isSafeInternalActionPath(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (!trimmed.startsWith("/")) return false;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return false;
  if (/\\/.test(trimmed)) return false;
  if (/%(2f|5c|0d|0a)/i.test(trimmed)) return false;
  if (/[\r\n\0]/.test(trimmed)) return false;
  if (/^\/(admin|api|auth\/callback|sample-certificate)(\/|$|\?|#)/i.test(trimmed)) return false;
  return true;
}

export const edgeNotificationBaseSchema = z.object({
  internal_name: z.string().trim().min(2).max(80),
  category: z.enum(["offer", "course", "announcement"]),
  title: z.string().trim().min(2).max(60),
  description: z.string().trim().min(2).max(160),
  action_type: z.enum(["none", "link", "copy_coupon"]).default("none"),
  action_label: z.string().trim().max(32).nullable().optional(),
  action_url: z.string().trim().max(240).nullable().optional(),
  course_id: z.string().uuid().nullable().optional(),
  coupon_id: z.string().uuid().nullable().optional(),
  audience: z
    .enum([
      "all",
      "signed_out",
      "authenticated",
      "no_purchases",
      "enrolled",
      "selected_courses",
      "completed_courses",
      "coupon_eligible",
    ])
    .default("all"),
  priority: z.number().int().min(1).max(999).default(10),
  status: z
    .enum(["draft", "scheduled", "published", "paused", "expired", "archived"])
    .default("draft"),
  starts_at: z.string().datetime({ offset: true }).nullable().optional(),
  expires_at: z.string().datetime({ offset: true }).nullable().optional(),
});

export const edgeNotificationSchema = edgeNotificationBaseSchema.superRefine((data, ctx) => {
    if (data.action_url && !isSafeInternalActionPath(data.action_url)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["action_url"],
        message: "Destination must be a safe internal path starting with /.",
      });
    }
    if (data.action_type === "link" && (!data.action_label?.trim() || !data.action_url?.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["action_url"],
        message: "Link actions require both an action label and a safe destination path.",
      });
    }
    if (data.category === "offer" && data.status === "published" && !data.coupon_id) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["coupon_id"],
        message: "Published offer notifications must be linked to a live coupon.",
      });
    }
    if (data.starts_at && data.expires_at) {
      if (new Date(data.expires_at).getTime() <= new Date(data.starts_at).getTime()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["expires_at"],
          message: "Expiry time must be after the start time.",
        });
      }
    }
    if (data.status === "scheduled" && !data.starts_at) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["starts_at"],
        message: "Scheduled notifications require a start date and time.",
      });
    }
  });

/**
 * Converts an HTML datetime-local input interpreted in Asia/Kolkata (+05:30)
 * into a UTC ISO-8601 string for database storage.
 */
export function istLocalInputToUtcIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)) return null;
  const d = new Date(`${trimmed}:00+05:30`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

/**
 * Converts a UTC ISO-8601 timestamp into an Asia/Kolkata datetime-local string (YYYY-MM-DDTHH:mm).
 */
export function utcIsoToIstLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const hr = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hr}:${get("minute")}`;
}
