import crypto from "node:crypto";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  dispatchClaimedOutboxRow,
  MAX_MAIL_ATTEMPTS,
  type MailOutboxRow,
} from "@/lib/domain/mail-outbox";

/**
 * Scheduled Background Worker — POST /api/jobs/reconcile
 * Protected by CRON_SECRET Bearer token.
 * Dispatches pending transactional emails under the strict 2-email contract.
 */
export async function POST(request: Request) {
  try {
    const secret = process.env.CRON_SECRET?.trim();
    if (!secret) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "CRON_SECRET is not configured.", 503);
    }

    const auth = request.headers.get("authorization") ?? "";
    const provided = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
    const a = Buffer.from(secret, "utf8");
    const b = Buffer.from(provided, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      throw new AppError("UNAUTHORIZED", "Invalid scheduler credentials.", 401);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Server database credentials unavailable.", 503);
    }

    const { data: pending } = await adminDb
      .schema("mw_private")
      .from("mail_outbox")
      .select("id, event_type, business_key, idempotency_key, recipient_email, payload, status, attempts")
      .eq("status", "queued")
      .lt("attempts", MAX_MAIL_ATTEMPTS)
      .order("created_at", { ascending: true })
      .limit(20);

    let dispatched = 0;
    let failed = 0;

    for (const row of pending ?? []) {
      const { data: claimed } = await adminDb
        .schema("mw_private")
        .from("mail_outbox")
        .update({ status: "claimed", updated_at: new Date().toISOString() })
        .eq("id", row.id)
        .eq("status", "queued")
        .select("id, event_type, business_key, idempotency_key, recipient_email, payload, status, attempts")
        .maybeSingle();

      if (!claimed) continue;

      const outcome = await dispatchClaimedOutboxRow(adminDb, claimed as MailOutboxRow);
      if (outcome === "accepted") {
        dispatched++;
      } else {
        failed++;
      }
    }

    return apiSuccess({ checked: pending?.length ?? 0, dispatched, failed });
  } catch (err) {
    return apiError(err);
  }
}
