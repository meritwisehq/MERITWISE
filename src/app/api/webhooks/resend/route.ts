import crypto from "node:crypto";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { mapResendWebhookStatus } from "@/lib/domain/mail-outbox";

const MAX_TIMESTAMP_DRIFT_SECONDS = 5 * 60;

/**
 * Verifies Resend (Svix) webhook HMAC-SHA256 signatures per Svix spec:
 * - Signed content: `${svix-id}.${svix-timestamp}.${rawBody}`
 * - Secret: strip optional `whsec_` prefix and base64-decode
 * - Header `svix-signature`: space-separated list of `v1,<base64-signature>`
 */
function verifySvixSignature(params: {
  rawBody: string;
  secret: string;
  svixId: string;
  svixTimestamp: string;
  svixSignature: string;
}): boolean {
  const ts = Number(params.svixTimestamp);
  if (!Number.isFinite(ts)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > MAX_TIMESTAMP_DRIFT_SECONDS) {
    return false;
  }

  const secretRaw = params.secret.startsWith("whsec_")
    ? params.secret.slice("whsec_".length)
    : params.secret;
  const key = Buffer.from(secretRaw, "base64");
  if (key.length === 0) return false;

  const signedContent = `${params.svixId}.${params.svixTimestamp}.${params.rawBody}`;
  const expected = crypto.createHmac("sha256", key).update(signedContent, "utf8").digest();

  const candidates = params.svixSignature.split(/\s+/).filter(Boolean);
  for (const entry of candidates) {
    const [version, sigB64] = entry.split(",");
    if (version !== "v1" || !sigB64) continue;
    const provided = Buffer.from(sigB64, "base64");
    if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
      return true;
    }
  }
  return false;
}

/**
 * Resend Webhook Endpoint — https://meritwise.in/api/webhooks/resend
 * Tracks accepted, delivered, bounced, and failed states for the 2 allowed email events only.
 */
export async function POST(request: Request) {
  try {
    const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
    if (!secret) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "RESEND_WEBHOOK_SECRET is not configured.",
        503
      );
    }

    const svixId = request.headers.get("svix-id")?.trim() ?? "";
    const svixTimestamp = request.headers.get("svix-timestamp")?.trim() ?? "";
    const svixSignature = request.headers.get("svix-signature")?.trim() ?? "";

    if (!svixId || !svixTimestamp || !svixSignature) {
      throw new AppError("UNAUTHORIZED", "Missing webhook signature headers.", 401);
    }

    const rawBody = await request.text();
    const isValid = verifySvixSignature({
      rawBody,
      secret,
      svixId,
      svixTimestamp,
      svixSignature,
    });

    if (!isValid) {
      throw new AppError("UNAUTHORIZED", "Invalid webhook signature.", 401);
    }

    const payload = JSON.parse(rawBody) as {
      type?: string;
      data?: { email_id?: string; bounce?: { message?: string } };
    };
    const nextStatus = mapResendWebhookStatus(payload.type);
    const emailId = payload.data?.email_id?.trim();

    if (nextStatus && emailId) {
      const adminDb = createAdminSupabaseClient();
      if (adminDb) {
        const update: Record<string, string> = {
          status: nextStatus,
          updated_at: new Date().toISOString(),
        };
        if (nextStatus !== "delivered" && payload.data?.bounce?.message) {
          update.last_error = payload.data.bounce.message;
        }
        await adminDb
          .schema("mw_private")
          .from("mail_outbox")
          .update(update)
          .eq("provider_message_id", emailId);
      }
    }

    return apiSuccess({
      received: true,
      eventType: payload.type ?? "unknown",
      updatedStatus: nextStatus,
    });
  } catch (err) {
    return apiError(err);
  }
}
