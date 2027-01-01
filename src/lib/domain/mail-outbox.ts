import type { SupabaseClient } from "@supabase/supabase-js";
import {
  dispatchMailViaResend,
  renderTransactionalMail,
  type MailEventPayload,
} from "@/lib/domain/mail";

export const MAX_MAIL_ATTEMPTS = 5;

export interface MailOutboxRow {
  id: string;
  event_type: string;
  business_key: string;
  idempotency_key: string;
  recipient_email: string;
  payload: Record<string, unknown>;
  status: string;
  attempts: number | null;
}

export function isResendLiveConfigured(): boolean {
  const transport = process.env.MAIL_TRANSPORT?.trim() || "local";
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim();
  return transport === "resend" && Boolean(apiKey) && Boolean(from);
}

export function mapResendWebhookStatus(
  eventType: string | undefined
): "delivered" | "bounced" | "failed" | null {
  switch (eventType) {
    case "email.delivered":
      return "delivered";
    case "email.bounced":
      return "bounced";
    case "email.failed":
    case "email.complained":
      return "failed";
    default:
      return null;
  }
}

export function buildMailPayloadFromOutboxRow(row: MailOutboxRow): MailEventPayload {
  return {
    event: row.event_type,
    recipientEmail: row.recipient_email,
    ...(row.payload as Record<string, unknown>),
  } as MailEventPayload;
}

export async function dispatchClaimedOutboxRow(
  adminDb: SupabaseClient,
  row: MailOutboxRow
): Promise<"accepted" | "failed"> {
  const nextAttempts = Number(row.attempts ?? 0) + 1;
  const nowIso = new Date().toISOString();

  try {
    const rendered = renderTransactionalMail(buildMailPayloadFromOutboxRow(row));
    const res = await dispatchMailViaResend(rendered);

    if (res.status === "accepted") {
      await adminDb
        .schema("mw_private")
        .from("mail_outbox")
        .update({
          status: "accepted",
          provider_message_id: res.providerMessageId ?? null,
          attempts: nextAttempts,
          last_error: null,
          updated_at: nowIso,
        })
        .eq("id", row.id);
      return "accepted";
    }

    await adminDb
      .schema("mw_private")
      .from("mail_outbox")
      .update({
        status: nextAttempts >= MAX_MAIL_ATTEMPTS ? "failed" : "queued",
        attempts: nextAttempts,
        last_error: res.error ?? "Delivery failed",
        updated_at: nowIso,
      })
      .eq("id", row.id);
    return "failed";
  } catch (err) {
    await adminDb
      .schema("mw_private")
      .from("mail_outbox")
      .update({
        status: nextAttempts >= MAX_MAIL_ATTEMPTS ? "failed" : "queued",
        attempts: nextAttempts,
        last_error: err instanceof Error ? err.message : "Dispatch error",
        updated_at: nowIso,
      })
      .eq("id", row.id);
    return "failed";
  }
}

/**
 * Best-effort immediate dispatch for a newly queued outbox row.
 * Safe under concurrent callers (verify + webhook + reconcile): atomically
 * transitions status from 'queued' to 'claimed' before contacting Resend.
 */
export async function dispatchQueuedMailByBusinessKey(
  adminDb: SupabaseClient,
  businessKey: string
): Promise<"skipped" | "accepted" | "failed"> {
  if (!isResendLiveConfigured()) return "skipped";

  try {
    const { data: claimed } = await adminDb
      .schema("mw_private")
      .from("mail_outbox")
      .update({ status: "claimed", updated_at: new Date().toISOString() })
      .eq("business_key", businessKey)
      .eq("status", "queued")
      .lt("attempts", MAX_MAIL_ATTEMPTS)
      .select("id, event_type, business_key, idempotency_key, recipient_email, payload, status, attempts")
      .maybeSingle();

    if (!claimed) return "skipped";
    return await dispatchClaimedOutboxRow(adminDb, claimed as MailOutboxRow);
  } catch {
    return "failed";
  }
}
