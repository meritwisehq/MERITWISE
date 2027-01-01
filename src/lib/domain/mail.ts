import crypto from "node:crypto";
import { ALLOWED_MAIL_EVENTS, type AllowedMailEvent, OPERATOR_ORIGIN, PRODUCTION_ORIGIN } from "@/lib/constants";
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

function wrapEmailLayout(
  title: string,
  preheader: string,
  editionLabel: string,
  editionSubtext: string,
  bodyHtml: string,
  safeBase: string
): string {
  const logoLightUrl = `${safeBase}/brand/logo-light.png`;
  const axiomisLogoUrl = `${safeBase}/brand/axiomis-logo-color.png`;
  const currentYear = new Date().getUTCFullYear();
  const copyrightYear = currentYear >= 2027 ? currentYear : 2027;

  return `<!doctype html>
<html lang="en-IN" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no" />
  <title>${escapeHtml(title)}</title>
  <style>
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; background: #F2F0EB; }
    @media only screen and (max-width: 600px) {
      .mw-outer { padding: 12px 8px !important; }
      .mw-shell { border-radius: 16px !important; }
      .mw-masthead { padding: 18px 16px !important; }
      .mw-logo-cell { width: auto !important; padding-right: 10px !important; }
      .mw-logo-img { width: 36px !important; height: 22px !important; max-width: none !important; }
      .mw-brand-cell { display: block !important; width: 100% !important; }
      .mw-brand-text { white-space: normal !important; }
      .mw-wordmark { font-size: 14px !important; letter-spacing: 0.18em !important; }
      .mw-submark { font-size: 9px !important; letter-spacing: 0.09em !important; line-height: 1.35 !important; }
      .mw-edition-cell { display: block !important; width: 100% !important; text-align: left !important; padding-top: 12px !important; }
      .mw-body { padding: 24px 18px 22px !important; }
      .mw-footer { padding: 18px 18px 22px !important; }
      .mw-headline { font-size: 24px !important; line-height: 1.2 !important; }
      .mw-body-copy { font-size: 14px !important; line-height: 1.6 !important; margin-bottom: 20px !important; }
      .mw-amount { font-size: 24px !important; }
      .mw-card-pad { padding: 14px 14px !important; }
      .mw-plaque-inner { padding: 20px 14px !important; }
      .mw-cert-name { font-size: 21px !important; }
      .mw-cred-badge { font-size: 11px !important; letter-spacing: 0.04em !important; padding: 6px 11px !important; }
      .mw-kv-label, .mw-kv-val { display: block !important; width: 100% !important; text-align: left !important; box-sizing: border-box !important; }
      .mw-kv-label { padding: 9px 0 2px !important; border-bottom: none !important; font-size: 12px !important; }
      .mw-kv-val { padding: 0 0 9px !important; }
      .mw-amount-cell { display: block !important; width: 100% !important; text-align: left !important; padding-top: 12px !important; margin-top: 10px !important; border-top: 1px solid #E6DEC9 !important; white-space: normal !important; }
      .mw-btn-cell { display: block !important; width: 100% !important; padding: 0 0 10px 0 !important; white-space: normal !important; }
      .mw-btn-cell-last { display: block !important; width: 100% !important; padding: 0 !important; white-space: normal !important; }
      .mw-btn-primary, .mw-btn-secondary { display: block !important; width: 100% !important; text-align: center !important; box-sizing: border-box !important; padding: 13px 16px !important; }
      .mw-cobrand-left, .mw-cobrand-right { display: block !important; width: 100% !important; text-align: center !important; }
      .mw-cobrand-inner { margin: 0 auto !important; }
      .mw-cobrand-right { padding-top: 10px !important; white-space: normal !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#F2F0EB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#101011;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F2F0EB;">
    <tr>
      <td align="center" class="mw-outer" style="padding:36px 16px;">
        <!--[if (gte mso 9)|(IE)]><table role="presentation" width="600" align="center" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="mw-shell" style="max-width:600px;width:100%;background:#FCFBF8;border:1px solid #DFD8CA;border-radius:22px;overflow:hidden;box-shadow:0 18px 48px -28px rgba(16,16,17,0.22);">
          <!-- Top antique-gold accent bar -->
          <tr>
            <td style="height:3px;line-height:3px;font-size:0;background:linear-gradient(90deg,#8A692F 0%,#E8D5A3 35%,#BD9953 68%,#8A692F 100%);">&nbsp;</td>
          </tr>
          <!-- Obsidian Masthead (2-row balanced lockup) -->
          <tr>
            <td class="mw-masthead" style="background:#101011;padding:24px 34px 20px;border-bottom:1px solid #2A261E;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <!-- Row 1: Logo and Branding -->
                <tr>
                  <td valign="middle" style="vertical-align:middle;padding-bottom:16px;border-bottom:1px solid #24211B;">
                    <a href="${escapeHtml(safeBase)}" style="text-decoration:none;display:inline-block;">
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                        <tr>
                          <td class="mw-logo-cell" valign="middle" style="padding-right:12px;vertical-align:middle;box-sizing:content-box;">
                            <img src="${escapeHtml(logoLightUrl)}" alt="MERITWISE logo" class="mw-logo-img" width="43" height="26" style="display:block;width:43px;height:26px;max-width:none;object-fit:contain;" />
                          </td>
                          <td class="mw-brand-text" valign="middle" style="vertical-align:middle;white-space:nowrap;">
                            <div class="mw-wordmark" style="font-size:16px;line-height:1.1;letter-spacing:0.22em;font-weight:600;color:#FAF8F3;">MERITWISE</div>
                            <div class="mw-submark" style="font-size:10px;line-height:1.3;letter-spacing:0.14em;color:#D8C089;text-transform:uppercase;margin-top:3px;">A Product of AXIOMIS TECHNOLOGIES</div>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                </tr>
                <!-- Row 2: Edition Capsule and Supporting Text -->
                <tr>
                  <td valign="middle" style="vertical-align:middle;padding-top:14px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        ${
                          editionSubtext
                            ? `<td valign="middle" style="vertical-align:middle;white-space:nowrap;width:1%;padding-right:12px;">
                          <span style="display:inline-block;padding:5px 12px;border-radius:999px;border:1px solid #4A3E27;background:#1A1814;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#E8D5A3;font-weight:600;">${escapeHtml(editionLabel)}</span>
                        </td>
                        <td valign="middle" style="vertical-align:middle;font-size:12px;line-height:1.4;color:#A8A196;">${escapeHtml(editionSubtext)}</td>`
                            : `<td align="center" valign="middle" style="vertical-align:middle;text-align:center;">
                          <span style="display:inline-block;padding:5px 14px;border-radius:999px;border:1px solid #4A3E27;background:#1A1814;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#E8D5A3;font-weight:600;">${escapeHtml(editionLabel)}</span>
                        </td>`
                        }
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Main Editorial Body -->
          <tr>
            <td class="mw-body" style="padding:34px 34px 30px;background:#FCFBF8;">${bodyHtml}</td>
          </tr>
          <!-- AXIOMIS TECHNOLOGIES Co-Brand Footer -->
          <tr>
            <td class="mw-footer" align="center" style="padding:26px 34px 28px;background:#F4F0E7;border-top:1px solid #E6DFD2;text-align:center;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <!-- Centered AXIOMIS TECHNOLOGIES Lockup -->
                <tr>
                  <td align="center" style="padding-bottom:14px;">
                    <a href="${OPERATOR_ORIGIN}" style="text-decoration:none;display:inline-block;">
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto;">
                        <tr>
                          <td valign="middle" style="padding-right:10px;vertical-align:middle;box-sizing:content-box;">
                            <img src="${escapeHtml(axiomisLogoUrl)}" alt="AXIOMIS TECHNOLOGIES logo" width="30" height="28" style="display:block;width:30px;height:28px;max-width:none;object-fit:contain;" />
                          </td>
                          <td valign="middle" style="vertical-align:middle;text-align:left;white-space:nowrap;">
                            <div style="font-size:9.5px;line-height:1.25;letter-spacing:0.16em;text-transform:uppercase;color:#6E6556;">A Product of</div>
                            <div style="font-size:12px;line-height:1.3;letter-spacing:0.12em;font-weight:700;color:#1C1B19;">AXIOMIS TECHNOLOGIES</div>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                </tr>
                <!-- Domain Links -->
                <tr>
                  <td align="center" style="padding-bottom:18px;border-bottom:1px solid #E3DBC9;font-size:12px;line-height:1.4;letter-spacing:0.02em;color:#5A5347;">
                    <a href="${PRODUCTION_ORIGIN}" style="color:#78591F;text-decoration:none;font-weight:600;">meritwise.in</a>
                    <span style="color:#C2B8A6;padding:0 8px;">&middot;</span>
                    <a href="${OPERATOR_ORIGIN}" style="color:#5A5347;text-decoration:none;font-weight:500;">axiomis.in</a>
                  </td>
                </tr>
                <!-- Policy & Copyright -->
                <tr>
                  <td align="center" style="padding-top:16px;text-align:center;">
                    <p style="margin:0 auto 10px;max-width:400px;font-size:11.5px;line-height:1.65;color:#665F54;">
                      This is a one-time transactional email. No marketing emails, reminders, or tracking pixels.
                    </p>
                    <div style="font-size:11px;line-height:1.5;letter-spacing:0.03em;color:#7D7567;">
                      &copy; ${copyrightYear} AXIOMIS TECHNOLOGIES. All rights reserved.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <!--[if (gte mso 9)|(IE)]></td></tr></table><![endif]-->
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
      <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#8A692F;font-weight:700;margin-bottom:8px;">Enrollment Confirmed</div>
      <h1 class="mw-headline" style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.18;font-weight:400;letter-spacing:-0.015em;color:#101011;">Purchase confirmed</h1>
      <div style="width:44px;height:2px;background:#BD9953;margin:0 0 18px;"></div>
      <p class="mw-body-copy" style="margin:0 0 24px;font-size:15px;line-height:1.65;color:#3A3A3E;">
        Hello ${escapeHtml(payload.recipientName)}, your all-inclusive enrollment in <strong style="color:#101011;">${escapeHtml(payload.itemTitle)}</strong> is now active. Your purchase includes every module, resource, assessment, reassessment, and your verified certificate upon Completion.
      </p>

      <!-- Archival Receipt Ledger Card -->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#FFFFFF;border:1px solid #E2DACB;border-radius:16px;overflow:hidden;margin-bottom:26px;">
        <tr>
          <td class="mw-card-pad" style="background:#F8F4EA;border-bottom:1px solid #E6DEC9;padding:18px 22px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td class="mw-kv-label" valign="bottom" style="vertical-align:bottom;border-bottom:none;">
                  <div style="font-size:10.5px;letter-spacing:0.14em;text-transform:uppercase;color:#78591F;font-weight:600;margin-bottom:4px;">Purchased Course</div>
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.3;color:#101011;">${escapeHtml(payload.itemTitle)}</div>
                </td>
                <td class="mw-amount-cell" align="right" valign="bottom" style="vertical-align:bottom;text-align:right;white-space:nowrap;">
                  <div style="font-size:10.5px;letter-spacing:0.14em;text-transform:uppercase;color:#78591F;font-weight:600;margin-bottom:2px;">Amount Paid</div>
                  <div class="mw-amount" style="font-size:26px;line-height:1.1;font-weight:700;color:#101011;letter-spacing:-0.02em;">${escapeHtml(amount)}</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="mw-card-pad" style="padding:10px 22px 14px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13.5px;line-height:1.5;">
              <tr>
                <td class="mw-kv-label" style="padding:10px 0;color:#6A6459;border-bottom:1px solid #F0ECE3;">Order reference</td>
                <td class="mw-kv-val" align="right" style="padding:10px 0;color:#101011;font-weight:600;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:12.5px;border-bottom:1px solid #F0ECE3;word-break:break-word;">${escapeHtml(payload.orderNumber)}</td>
              </tr>
              <tr>
                <td class="mw-kv-label" style="padding:10px 0;color:#6A6459;border-bottom:1px solid #F0ECE3;">Purchase date</td>
                <td class="mw-kv-val" align="right" style="padding:10px 0;color:#101011;border-bottom:1px solid #F0ECE3;">${escapeHtml(dateStr)}</td>
              </tr>
              <tr>
                <td class="mw-kv-label" style="padding:10px 0;color:#6A6459;">Payment ID</td>
                <td class="mw-kv-val" align="right" style="padding:10px 0;color:#101011;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:12.5px;word-break:break-all;">${escapeHtml(payload.providerPaymentId)}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Actions -->
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
        <tr>
          <td class="mw-btn-cell" style="padding-right:12px;width:1%;white-space:nowrap;">
            <a href="${escapeHtml(courseUrl)}" class="mw-btn-primary" style="display:inline-block;background:#101011;color:#FAF8F3;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:14px;font-weight:600;letter-spacing:0.01em;border:1px solid #101011;">Start Learning &rarr;</a>
          </td>
          <td class="mw-btn-cell-last" style="width:99%;">
            <a href="${escapeHtml(purchaseUrl)}" class="mw-btn-secondary" style="display:inline-block;background:transparent;color:#78591F;text-decoration:none;padding:13px 22px;border-radius:999px;font-size:14px;font-weight:600;border:1px solid #D4C39C;">View receipt</a>
          </td>
        </tr>
      </table>`;

    const text = [
      `MERITWISE`,
      `A Product of AXIOMIS TECHNOLOGIES`,
      `────────────────────────────────────────`,
      `OFFICIAL RECEIPT · ${payload.orderNumber}`,
      ``,
      `Hello ${payload.recipientName},`,
      ``,
      `Thank you for your purchase. Your all-inclusive enrollment in ${payload.itemTitle} is now active. This covers every module, resource, assessment, reassessment, and your verified certificate upon Completion.`,
      ``,
      `PURCHASE SUMMARY`,
      `────────────────────────────────────────`,
      `Course:           ${payload.itemTitle}`,
      `Amount paid:      ${amount}`,
      `Order reference:  ${payload.orderNumber}`,
      `Purchase date:    ${dateStr}`,
      `Payment ID:       ${payload.providerPaymentId}`,
      `────────────────────────────────────────`,
      ``,
      `Start Learning:`,
      `${courseUrl}`,
      ``,
      `View Official Receipt:`,
      `${purchaseUrl}`,
      ``,
      `Warm regards,`,
      `The MERITWISE Team`,
      ``,
      `────────────────────────────────────────`,
      `MERITWISE — A Product of AXIOMIS TECHNOLOGIES`,
      `${PRODUCTION_ORIGIN}  ·  ${OPERATOR_ORIGIN}`,
      `This is a one-time transactional email. No marketing emails, reminders, or tracking pixels.`,
      `© ${new Date().getUTCFullYear() >= 2027 ? new Date().getUTCFullYear() : 2027} AXIOMIS TECHNOLOGIES. All rights reserved.`,
    ].join("\n");

    return {
      event: payload.event,
      businessKey,
      idempotencyKey,
      to: payload.recipientEmail,
      subject,
      preheader,
      html: wrapEmailLayout(
        subject,
        preheader,
        "Official Receipt",
        "",
        bodyHtml,
        safeBase
      ),
      text,
    };
  }

  // certificate_issued
  const dateStr = formatDateIST(payload.issuedAtIso, false);
  const walletUrl = `${safeBase}/certificates`;
  const verifyUrl = `${safeBase}/verify/${encodeURIComponent(payload.credentialCode)}`;
  const subject = `Your MERITWISE certificate is ready — ${payload.courseTitle}`;
  const preheader = `Your verified certificate for ${payload.courseTitle} is ready to download.`;

  const bodyHtml = `
    <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#8A692F;font-weight:700;margin-bottom:8px;">Certificate Ready</div>
    <h1 class="mw-headline" style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.18;font-weight:400;letter-spacing:-0.015em;color:#101011;">Your certificate is ready</h1>
    <div style="width:44px;height:2px;background:#BD9953;margin:0 0 18px;"></div>
    <p class="mw-body-copy" style="margin:0 0 22px;font-size:15px;line-height:1.65;color:#3A3A3E;">
      Congratulations ${escapeHtml(payload.recipientName)}! Your verified Certificate of Completion for <strong style="color:#101011;">${escapeHtml(payload.courseTitle)}</strong> is now ready. You can download it anytime from your MERITWISE certificate wallet.
    </p>

    <!-- Compact Credential Reference Strip -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F8F5EE;border:1px solid #E5D7B5;border-radius:12px;margin-bottom:26px;">
      <tr>
        <td class="mw-card-pad" style="padding:14px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:13px;line-height:1.5;">
            <tr>
              <td class="mw-kv-label" style="padding:4px 0;color:#6A6459;">Credential ID</td>
              <td class="mw-kv-val" align="right" style="padding:4px 0;color:#101011;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:12.5px;font-weight:600;word-break:break-all;">${escapeHtml(payload.credentialCode)}</td>
            </tr>
            <tr>
              <td class="mw-kv-label" style="padding:4px 0;color:#6A6459;">Issued on</td>
              <td class="mw-kv-val" align="right" style="padding:4px 0;color:#101011;">${escapeHtml(dateStr)}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Actions -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
      <tr>
        <td class="mw-btn-cell" style="padding-right:12px;width:1%;white-space:nowrap;">
          <a href="${escapeHtml(walletUrl)}" class="mw-btn-primary" style="display:inline-block;background:#BD9953;color:#101011;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:14px;font-weight:600;letter-spacing:0.01em;border:1px solid #A8843F;">Download certificate &rarr;</a>
        </td>
        <td class="mw-btn-cell-last" style="width:99%;">
          <a href="${escapeHtml(verifyUrl)}" class="mw-btn-secondary" style="display:inline-block;background:transparent;color:#101011;text-decoration:none;padding:13px 22px;border-radius:999px;font-size:14px;font-weight:600;border:1px solid #CFC7B8;">Verify link</a>
        </td>
      </tr>
    </table>`;

  const text = [
    `MERITWISE`,
    `A Product of AXIOMIS TECHNOLOGIES`,
    `────────────────────────────────────────`,
    `CERTIFICATE READY`,
    ``,
    `Congratulations ${payload.recipientName}!`,
    ``,
    `Your verified Certificate of Completion for ${payload.courseTitle} is now ready. You can download it anytime from your MERITWISE certificate wallet.`,
    ``,
    `Credential ID: ${payload.credentialCode}`,
    `Issued on:     ${dateStr}`,
    ``,
    `Download Certificate:`,
    `${walletUrl}`,
    ``,
    `Public Verification Link:`,
    `${verifyUrl}`,
    ``,
    `Warm regards,`,
    `The MERITWISE Team`,
    ``,
    `────────────────────────────────────────`,
    `MERITWISE — A Product of AXIOMIS TECHNOLOGIES`,
    `${PRODUCTION_ORIGIN}  ·  ${OPERATOR_ORIGIN}`,
    `This is a one-time transactional email. No marketing emails, reminders, or tracking pixels.`,
    `© ${new Date().getUTCFullYear() >= 2027 ? new Date().getUTCFullYear() : 2027} AXIOMIS TECHNOLOGIES. All rights reserved.`,
  ].join("\n");

  return {
    event: payload.event,
    businessKey,
    idempotencyKey,
    to: payload.recipientEmail,
    subject,
    preheader,
    html: wrapEmailLayout(
      subject,
      preheader,
      "Verified Credential",
      "",
      bodyHtml,
      safeBase
    ),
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
