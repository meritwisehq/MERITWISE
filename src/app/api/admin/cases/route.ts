import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const updateCaseSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["open", "in_progress", "waiting", "resolved", "closed", "new", "acknowledged", "in_review", "awaiting_information"]),
  replyBody: z.string().trim().max(2000).optional(),
  visibility: z.enum(["public", "internal"]).default("public"),
});

export async function GET() {
  try {
    await requireStaffSession();
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    const { data, error } = await adminDb
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, userId } = await requireStaffSession();
    const parsed = updateCaseSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid case update payload.", 400);
    }
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    const updates: Record<string, unknown> = {
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
    };

    const { data: ticket, error } = await adminDb
      .from("support_tickets")
      .update(updates)
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    if (parsed.data.replyBody) {
      await adminDb.from("ticket_events").insert({
        ticket_id: parsed.data.id,
        actor_id: userId,
        actor_role: "staff",
        visibility: parsed.data.visibility,
        event_type: "reply",
        body: parsed.data.replyBody,
      });
    }

    await logStaffAudit(supabase, "case.updated", "support_ticket", parsed.data.id, {
      status: parsed.data.status,
      hasReply: Boolean(parsed.data.replyBody),
    });

    return apiSuccess(ticket);
  } catch (err) {
    return apiError(err);
  }
}
