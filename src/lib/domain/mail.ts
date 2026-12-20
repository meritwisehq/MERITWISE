import crypto from "node:crypto";
import { ALLOWED_MAIL_EVENTS, type AllowedMailEvent, PRODUCTION_ORIGIN } from "@/lib/constants";
import { formatDateIST, formatINR } from "@/lib/format";
import { escapeHtml } from "@/lib/utils";

/**
 * STRICT TWO-EMAIL COMMUNICATIONS CONTRACT (§11)
 *
 * Only TWO application email triggers exist in the entire system:
 * 1. payment_captured  (unique key: receipt:<providerPaymentId>)
 * 2. certificate_issued (unique key: unlock:<originalLineageId>)
 *
 * No welcome mail, OTP mail, reminders, failure mails, grade mails,
 * support replies, password resets, admin blasts, or certificate resends.
 */

export interface PaymentCapturedPayload {
  event: "payment_captured";
  providerPaymentId: string;
  orderNumber: string;
  recipientEmail: string;
  recipientName: string;
  itemTitle: string;
  amountPaise: number;
  capturedAtIso: string;
  courseSlug: string;
}

export interface CertificateIssuedPayload {
  event: "certificate_issued";
  originalLineageId: string;
  credentialCode: string;
  recipientEmail: string;
  recipientName: string;
  courseTitle: string;
  issuedAtIso: string;
}

export type MailEventPayload = PaymentCapturedPayload | CertificateIssuedPayload;

export interface RenderedMail {
  event: AllowedMailEvent;
  businessKey: string;
  idempotencyKey: string;
  to: string;
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

export function assertAllowedMailEvent(event: string): asserts event is AllowedMailEvent {
  if (!ALLOWED_MAIL_EVENTS.includes(event as AllowedMailEvent)) {
    throw new Error(
      `Mail event "${event}" is forbidden by the MERITWISE two-email contract. Allowed: ${ALLOWED_MAIL_EVENTS.join(", ")}.`
    );
  }
}

export function buildMailBusinessKey(payload: MailEventPayload): string {
  assertAllowedMailEvent(payload.event);
  if (payload.event === "payment_captured") {
    return `receipt:${payload.providerPaymentId}`;
  }
  return `unlock:${payload.originalLineageId}`;
}

export function buildResendIdempotencyKey(businessKey: string): string {
  return crypto.createHash("sha256").update(`meritwise:${businessKey}`).digest("hex").slice(0, 48);
}

function wrapEmailLayout(title: string, preheader: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#101011;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#F8F5EF;border:1px solid #E5DFD3;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px 16px;border-bottom:1px solid #EAE4D9;">
              <span style="font-size:16px;letter-spacing:0.22em;font-weight:600;color:#101011;">MERITWISE</span>
              <span style="display:inline-block;width:6px;height:6px;border-radius:999px;background:#BD9953;margin-left:6px;vertical-align:super;"></span>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">${bodyHtml}</td>
          </tr>
          <tr>
            <td style="padding:18px 32px 24px;border-top:1px solid #EAE4D9;font-size:12px;line-height:1.6;color:#5A5A5E;">
              MERITWISE · Official domain <a href="${PRODUCTION_ORIGIN}" style="color:#927139;text-decoration:none;">meritwise.in</a><br/>
              This is a one-time transactional record sent under our two-email policy. No marketing emails or tracking pixels.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderTransactionalMail(payload: MailEventPayload, baseUrl = PRODUCTION_ORIGIN): RenderedMail {
  assertAllowedMailEvent(payload.event);
  const safeBase = baseUrl.replace(/\/+$/, "");
  const businessKey = buildMailBusinessKey(payload);
  const idempotencyKey = buildResendIdempotencyKey(businessKey);

  if (payload.event === "payment_captured") {
    const amount = formatINR(payload.amountPaise);
    const dateStr = formatDateIST(payload.capturedAtIso, true);
    const purchaseUrl = `${safeBase}/purchases/${encodeURIComponent(payload.orderNumber)}`;
    const courseUrl = `${safeBase}/course/${encodeURIComponent(payload.courseSlug)}`;
    const subject = `MERITWISE course purchase confirmed — ${payload.orderNumber}`;
    const preheader = `Receipt ${payload.orderNumber} for ${payload.itemTitle} (${amount})`;

    const bodyHtml = `
      <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111111;">Purchase confirmed</h1>
      <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#444444;">
        Hello ${escapeHtml(payload.recipientName)}, your all-inclusive enrollment in <strong>${escapeHtml(payload.itemTitle)}</strong> is confirmed. Your purchase covers every module, resource, assessment, reassessment, and your verified certificate upon passing.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FFFFFF;border:1px solid #E5DFD3;border-radius:12px;padding:16px;margin-bottom:22px;font-size:14px;">
        <tr><td style="padding:6px 0;color:#5A5A5E;">Purchased course</td><td align="right" style="padding:6px 0;font-weight:600;">${escapeHtml(payload.itemTitle)}</td></tr>
        <tr><td style="padding:6px 0;color:#5A5A5E;">Amount paid</td><td align="right" style="padding:6px 0;font-weight:600;">${escapeHtml(amount)}</td></tr>
        <tr><td style="padding:6px 0;color:#5A5A5E;">Purchase date</td><td align="right" style="padding:6px 0;">${escapeHtml(dateStr)}</td></tr>
        <tr><td style="padding:6px 0;color:#5A5A5E;">Order reference</td><td align="right" style="padding:6px 0;">${escapeHtml(payload.orderNumber)}</td></tr>
        <tr><td style="padding:6px 0;color:#5A5A5E;">Payment ID</td><td align="right" style="padding:6px 0;">${escapeHtml(payload.providerPaymentId)}</td></tr>
      </table>
      <p style="margin:0 0 18px;">
        <a href="${escapeHtml(courseUrl)}" style="display:inline-block;background:#111111;color:#FAFAF9;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:600;">Start Learning</a>
        &nbsp;&nbsp;
        <a href="${escapeHtml(purchaseUrl)}" style="display:inline-block;color:#8A692F;text-decoration:underline;font-size:14px;">View receipt</a>
      </p>`;

    const text = [
      `MERITWISE course purchase confirmed — ${payload.orderNumber}`,
      ``,
      `Hello ${payload.recipientName},`,
      `Your all-inclusive enrollment in ${payload.itemTitle} is confirmed.`,
      ``,
      `Purchased course: ${payload.itemTitle}`,
      `Amount paid: ${amount}`,
      `Purchase date: ${dateStr}`,
      `Order reference: ${payload.orderNumber}`,
      `Payment ID: ${payload.providerPaymentId}`,
      ``,
      `Start Learning: ${courseUrl}`,
      `View receipt: ${purchaseUrl}`,
    ].join("\n");

    return {
      event: payload.event,
      businessKey,
      idempotencyKey,
      to: payload.recipientEmail,
      subject,
      preheader,
      html: wrapEmailLayout(subject, preheader, bodyHtml),
      text,
    };
  }

  // certificate_issued
  const dateStr = formatDateIST(payload.issuedAtIso, false);
  const walletUrl = `${safeBase}/certificates`;
  const verifyUrl = `${safeBase}/verify/${encodeURIComponent(payload.credentialCode)}`;
  const subject = `Your MERITWISE certificate is ready — ${payload.courseTitle}`;
  const preheader = `Credential ID ${payload.credentialCode} issued for ${payload.recipientName}`;

  const bodyHtml = `
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#101011;">Your certificate is ready</h1>
    <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#252527;">
      Congratulations ${escapeHtml(payload.recipientName)}. Your verified Certificate of Completion has been issued.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FFFFFF;border:1px solid #E5DFD3;border-radius:12px;padding:16px;margin-bottom:22px;font-size:14px;">
      <tr><td style="padding:6px 0;color:#5A5A5E;">Recipient</td><td align="right" style="padding:6px 0;font-weight:600;">${escapeHtml(payload.recipientName)}</td></tr>
      <tr><td style="padding:6px 0;color:#5A5A5E;">Course</td><td align="right" style="padding:6px 0;font-weight:600;">${escapeHtml(payload.courseTitle)}</td></tr>
      <tr><td style="padding:6px 0;color:#5A5A5E;">Issue date</td><td align="right" style="padding:6px 0;">${escapeHtml(dateStr)}</td></tr>
      <tr><td style="padding:6px 0;color:#5A5A5E;">Credential ID</td><td align="right" style="padding:6px 0;font-family:monospace;">${escapeHtml(payload.credentialCode)}</td></tr>
    </table>
    <p style="margin:0 0 18px;">
      <a href="${escapeHtml(walletUrl)}" style="display:inline-block;background:#BD9953;color:#101011;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px;font-weight:600;">Open certificate wallet</a>
      &nbsp;&nbsp;
      <a href="${escapeHtml(verifyUrl)}" style="display:inline-block;color:#927139;text-decoration:underline;font-size:14px;">Public verification link</a>
    </p>`;

  const text = [
    `Your MERITWISE certificate is ready`,
    ``,
    `Congratulations ${payload.recipientName}.`,
    `Your verified Certificate of Completion has been issued.`,
    ``,
    `Recipient: ${payload.recipientName}`,
    `Course: ${payload.courseTitle}`,
    `Issue date: ${dateStr}`,
    `Credential ID: ${payload.credentialCode}`,
    ``,
    `Certificate wallet: ${walletUrl}`,
    `Public verification: ${verifyUrl}`,
  ].join("\n");

  return {
    event: payload.event,
    businessKey,
    idempotencyKey,
    to: payload.recipientEmail,
    subject,
    preheader,
    html: wrapEmailLayout(subject, preheader, bodyHtml),
    text,
  };
}

export interface MailSendResult {
  transport: "local" | "resend";
  status: "accepted" | "duplicate_ignored" | "failed";
  providerMessageId?: string;
  error?: string;
}

/**
 * In-memory durable ledger helper for isolated tests & local transport.
 * Guarantees at-most-once delivery per businessKey.
 */
export class LocalMailTransport {
  private readonly sentKeys = new Set<string>();
  public readonly messages: RenderedMail[] = [];

  async send(mail: RenderedMail): Promise<MailSendResult> {
    assertAllowedMailEvent(mail.event);
    if (this.sentKeys.has(mail.businessKey)) {
      return { transport: "local", status: "duplicate_ignored" };
    }
    this.sentKeys.add(mail.businessKey);
    this.messages.push(mail);
    return {
      transport: "local",
      status: "accepted",
      providerMessageId: `local_${mail.idempotencyKey.slice(0, 16)}`,
    };
  }

  get count() {
    return this.messages.length;
  }

  clear() {
    this.sentKeys.clear();
    this.messages.length = 0;
  }
}

export async function dispatchMailViaResend(
  mail: RenderedMail,
  options?: { apiKey?: string; from?: string }
): Promise<MailSendResult> {
  assertAllowedMailEvent(mail.event);
  const apiKey = options?.apiKey ?? process.env.RESEND_API_KEY?.trim();
  const from = options?.from ?? process.env.RESEND_FROM?.trim();

  if (!apiKey || !from) {
    return {
      transport: "resend",
      status: "failed",
      error: "Resend credentials (RESEND_API_KEY, RESEND_FROM) are not configured.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": mail.idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    });

    if (!res.ok) {
      return {
        transport: "resend",
        status: "failed",
        error: `Resend API responded with HTTP ${res.status}`,
      };
    }
    const json = (await res.json()) as { id?: string };
    return {
      transport: "resend",
      status: "accepted",
      providerMessageId: json.id,
    };
  } catch (err) {
    return {
      transport: "resend",
      status: "failed",
      error: err instanceof Error ? err.message : "Network error contacting Resend",
    };
  }
}
