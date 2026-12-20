import crypto from "node:crypto";
import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  computeGrievanceDeadlines,
  containsPaymentSecret,
  generateCaseAccessKey,
} from "@/lib/domain/cases";

const ALLOWED_CATEGORIES = [
  "account",
  "media",
  "assessment",
  "payment",
  "correction",
  "privacy",
  "grievance",
  "fraud",
  "copyright",
  "pre-enrolment",
  "sign-in",
  "learning",
  "refund",
  "credential",
  "account-deletion",
  "accessibility",
  "security",
  "other",
] as const;

const ticketSchema = z.object({
  caseType: z.enum(["support", "fraud", "grievance"]).default("support"),
  category: z.enum(ALLOWED_CATEGORIES).default("other"),
  requesterName: z.string().trim().max(120).optional(),
  replyContact: z.string().trim().max(160).optional(),
  subject: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(4000),
  orderRef: z.string().trim().max(120).optional(),
  channel: z.string().trim().max(100).optional(),
  suspiciousText: z.string().trim().max(1000).optional(),
  requestedResolution: z.string().trim().max(600).optional(),
  idempotencyKey: z.string().trim().max(100).optional(),
});

// Simple best-effort in-process throttle (defense in depth alongside edge WAF)
const RECENT_POSTS = new Map<string, number[]>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (RECENT_POSTS.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= 12) return true;
  list.push(now);
  RECENT_POSTS.set(ip, list);
  return false;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in to view your tickets.", 401);
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const { data, error } = await supabase
      .from("support_tickets")
      .select("id, reference_code, category, subject, status, priority, created_at, updated_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(ip)) {
      throw new AppError("RATE_LIMITED", "Too many requests. Please wait a minute and try again.", 429);
    }

    const body = await request.json();
    const parsed = ticketSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Review the highlighted fields before submitting.", 400);
    }

    const d = parsed.data;
    if (
      containsPaymentSecret(d.description) ||
      containsPaymentSecret(d.subject) ||
      containsPaymentSecret(d.orderRef ?? "") ||
      containsPaymentSecret(d.suspiciousText ?? "")
    ) {
      throw new AppError("VALIDATION_ERROR", "Remove payment secrets before continuing.", 400);
    }

    const user = await getCurrentUser();
    if (!user && !d.replyContact) {
      throw new AppError("VALIDATION_ERROR", "Enter a contact method we can use.", 400);
    }

    const referenceCode = `${d.caseType === "grievance" ? "MW-GRV" : d.caseType === "fraud" ? "MW-FRD" : "MW-TKT"}-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    const accessKey = generateCaseAccessKey();
    const receipt = new Date();
    const deadlines = d.caseType === "grievance" ? computeGrievanceDeadlines(receipt) : null;

    // Normalize to legacy category values if migration 000007 hasn't run on this DB yet
    const LEGACY_CATEGORIES = new Set([
      "account", "media", "assessment", "payment", "correction", "privacy", "grievance", "fraud", "copyright",
    ]);
    const legacyCategory = LEGACY_CATEGORIES.has(d.category)
      ? d.category
      : d.category === "refund"
        ? "payment"
        : d.category === "sign-in" || d.category === "account-deletion"
          ? "account"
          : d.category === "credential"
            ? "correction"
            : d.category === "security"
              ? "fraud"
              : "account";

    const db = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (!db) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Case submission is temporarily unavailable right now. Please try again shortly.",
        503
      );
    }

    // Try extended columns first (migration 20261220000007), fall back cleanly to core columns
    const extendedInsert = await db
      .from("support_tickets")
      .insert({
        reference_code: referenceCode,
        user_id: user?.id ?? null,
        case_type: d.caseType,
        category: d.category,
        requester_name: d.requesterName ?? null,
        reply_contact: d.replyContact ?? user?.email ?? null,
        subject: d.subject,
        description: d.description,
        order_ref: d.orderRef ?? null,
        channel: d.channel ?? null,
        suspicious_text: d.suspiciousText ?? null,
        requested_resolution: d.requestedResolution ?? null,
        access_token_hash: accessKey.hash,
        idempotency_key: d.idempotencyKey ?? null,
        ack_deadline_at: deadlines?.ackDeadlineIso ?? null,
        redress_deadline_at: deadlines?.redressDeadlineIso ?? null,
      })
      .select("reference_code")
      .maybeSingle();

    if (extendedInsert.error) {
      if (extendedInsert.error.code === "23505" && d.idempotencyKey) {
        return apiSuccess({
          referenceCode,
          caseType: d.caseType,
          receiptIso: receipt.toISOString(),
          ackDeadlineIso: deadlines?.ackDeadlineIso,
          redressDeadlineIso: deadlines?.redressDeadlineIso,
          duplicate: true,
        });
      }

      // Backward-compatible insert on pre-000007 schema
      const { error: baseErr } = await db.from("support_tickets").insert({
        reference_code: referenceCode,
        user_id: user?.id ?? null,
        category: legacyCategory,
        subject: `[${d.caseType.toUpperCase()}] ${d.subject}`,
        description: `${d.description}${d.orderRef ? `\n\nReference: ${d.orderRef}` : ""}`,
      });
      if (baseErr) {
        throw new AppError("INTERNAL_ERROR", "We could not confirm submission. Please try again.", 500);
      }
    }

    // Zero automated emails enqueued (strict two-email Resend policy)
    return apiSuccess(
      {
        referenceCode,
        caseType: d.caseType,
        accessKey: accessKey.raw,
        receiptIso: receipt.toISOString(),
        ackDeadlineIso: deadlines?.ackDeadlineIso,
        redressDeadlineIso: deadlines?.redressDeadlineIso,
        status: "new",
      },
      201
    );
  } catch (err) {
    return apiError(err);
  }
}
