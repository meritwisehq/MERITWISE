import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const SUPPORT_ROLES = ["super_admin", "admin", "support"] as const;
const VALID_STATUSES = ["open", "in_progress", "waiting", "resolved", "closed"] as const;

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(VALID_STATUSES),
});

/**
 * GET /api/admin/support
 * Returns real support & grievance tickets from public.support_tickets.
 */
export async function GET(request: Request) {
  try {
    await requireStaffSession(SUPPORT_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database service key unavailable.", 503);
    }

    const url = new URL(request.url);
    const statusFilter = url.searchParams.get("status");

    let query = adminDb
      .from("support_tickets")
      .select(
        "id, reference_code, category, subject, description, status, priority, requester_name, reply_contact, course_ref, order_ref, acknowledged_at, created_at, updated_at"
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (statusFilter === "open") {
      query = query.in("status", ["open", "in_progress", "waiting"]);
    } else if (statusFilter === "resolved") {
      query = query.in("status", ["resolved", "closed"]);
    }

    const { data, error } = await query;
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    return apiSuccess({ tickets: data ?? [] });
  } catch (err) {
    return apiError(err);
  }
}

/**
 * PATCH /api/admin/support
 * Updates a ticket's status in public.support_tickets with audit logging.
 */
export async function PATCH(request: Request) {
  try {
    const { supabase } = await requireStaffSession(SUPPORT_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database service key unavailable.", 503);
    }

    const parsed = patchSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Valid ticket id and status are required.", 400);
    }

    const nowIso = new Date().toISOString();
    const updatePayload: Record<string, unknown> = {
      status: parsed.data.status,
      updated_at: nowIso,
    };
    if (parsed.data.status !== "open") {
      updatePayload.acknowledged_at = nowIso;
    }

    const { data: ticket, error } = await adminDb
      .from("support_tickets")
      .update(updatePayload)
      .eq("id", parsed.data.id)
      .select("id, reference_code, status, acknowledged_at, updated_at")
      .single();

    if (error || !ticket) {
      throw new AppError("INTERNAL_ERROR", error?.message ?? "Failed to update ticket.", 500);
    }

    await logStaffAudit(supabase, "support.status_update", "support_tickets", parsed.data.id, {
      status: parsed.data.status,
    });

    return apiSuccess({ ticket });
  } catch (err) {
    return apiError(err);
  }
}
