import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { verifyCaseAccessKey } from "@/lib/domain/cases";

const lookupSchema = z.object({
  referenceCode: z.string().trim().min(6).max(40),
  accessKey: z.string().trim().min(8).max(120),
});

/**
 * Private case lookup requiring BOTH referenceCode AND one-time private accessKey.
 * Constant-time SHA-256 hash comparison; never exposes internal staff notes.
 */
export async function POST(request: Request) {
  try {
    const parsed = lookupSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("UNAUTHORIZED", "We could not open this case with the details provided.", 401);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Private case lookup is temporarily unavailable.",
        503
      );
    }

    const { data: ticket, error } = await adminDb
      .from("support_tickets")
      .select("id, reference_code, status, subject, created_at, ack_deadline_at, redress_deadline_at, access_token_hash")
      .eq("reference_code", parsed.data.referenceCode.toUpperCase())
      .maybeSingle();

    if (
      error ||
      !ticket ||
      !ticket.access_token_hash ||
      !verifyCaseAccessKey(parsed.data.accessKey, String(ticket.access_token_hash))
    ) {
      throw new AppError("UNAUTHORIZED", "We could not open this case with the details provided.", 401);
    }

    const { data: events } = await adminDb
      .from("ticket_events")
      .select("id, actor_role, body, created_at")
      .eq("ticket_id", ticket.id)
      .eq("visibility", "public")
      .order("created_at", { ascending: true });

    return apiSuccess({
      reference_code: ticket.reference_code,
      status: ticket.status,
      subject: ticket.subject,
      created_at: ticket.created_at,
      ack_deadline_at: ticket.ack_deadline_at ?? null,
      redress_deadline_at: ticket.redress_deadline_at ?? null,
      events: events ?? [],
    });
  } catch (err) {
    return apiError(err);
  }
}
