import crypto from "node:crypto";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  dispatchMailViaResend,
  renderTransactionalMail,
  type MailEventPayload,
} from "@/lib/domain/mail";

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
      .select("*")
      .eq("status", "queued")
      .lt("attempts", 5)
      .order("created_at", { ascending: true })
      .limit(20);

    let dispatched = 0;
    let failed = 0;

    for (const row of pending ?? []) {
      const payload = {
        event: row.event_type,
        recipientEmail: row.recipient_email,
        ...(row.payload as Record<string, unknown>),
      } as MailEventPayload;

      const rendered = renderTransactionalMail(payload);
      const res = await dispatchMailViaResend(rendered);

      if (res.status === "accepted") {
        dispatched++;
        await adminDb
          .schema("mw_private")
          .from("mail_outbox")
          .update({
            status: "accepted",
            provider_message_id: res.providerMessageId ?? null,
            attempts: Number(row.attempts ?? 0) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq("id", row.id);
      } else {
        failed++;
        await adminDb
          .schema("mw_private")
          .from("mail_outbox")
          .update({
            attempts: Number(row.attempts ?? 0) + 1,
            last_error: res.error ?? "Delivery failed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", row.id);
      }
    }

    return apiSuccess({ checked: pending?.length ?? 0, dispatched, failed });
  } catch (err) {
    return apiError(err);
  }
}
