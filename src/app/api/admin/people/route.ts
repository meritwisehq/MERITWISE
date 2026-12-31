import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const PEOPLE_ROLES = ["super_admin", "admin", "support", "credential_manager"] as const;

/**
 * GET /api/admin/people?q=...
 * Live learner directory backed by public.profiles + counts from enrollments, credentials, and orders.
 */
export async function GET(request: Request) {
  try {
    await requireStaffSession(PEOPLE_ROLES);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database service key unavailable.", 503);
    }

    const url = new URL(request.url);
    const rawQ = (url.searchParams.get("q") ?? "").trim().replace(/[,%()]/g, "");

    let query = adminDb
      .from("profiles")
      .select(
        "id, display_name, certificate_name, handle, college, city, state, passport_public, suspended_at, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (rawQ) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawQ);
      if (isUuid) {
        query = query.eq("id", rawQ);
      } else {
        query = query.or(
          `display_name.ilike.%${rawQ}%,certificate_name.ilike.%${rawQ}%,handle.ilike.%${rawQ}%`
        );
      }
    }

    const { data: profiles, error } = await query;
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    const rows = profiles ?? [];
    const userIds = rows.map((p) => String(p.id));

    const enrollCounts = new Map<string, number>();
    const credCounts = new Map<string, number>();
    const orderCounts = new Map<string, number>();

    if (userIds.length > 0) {
      const [enrRes, credRes, ordRes] = await Promise.all([
        adminDb.from("enrollments").select("user_id").in("user_id", userIds),
        adminDb.from("credentials").select("user_id").in("user_id", userIds).eq("status", "issued"),
        adminDb.from("orders").select("user_id").in("user_id", userIds).eq("status", "captured"),
      ]);
      for (const r of enrRes.data ?? []) {
        const k = String(r.user_id);
        enrollCounts.set(k, (enrollCounts.get(k) ?? 0) + 1);
      }
      for (const r of credRes.data ?? []) {
        const k = String(r.user_id);
        credCounts.set(k, (credCounts.get(k) ?? 0) + 1);
      }
      for (const r of ordRes.data ?? []) {
        const k = String(r.user_id);
        orderCounts.set(k, (orderCounts.get(k) ?? 0) + 1);
      }
    }

    const learners = rows.map((p) => {
      const id = String(p.id);
      return {
        id,
        displayName: p.display_name ? String(p.display_name) : null,
        certificateName: p.certificate_name ? String(p.certificate_name) : null,
        handle: p.handle ? String(p.handle) : null,
        college: p.college ? String(p.college) : null,
        city: p.city ? String(p.city) : null,
        state: p.state ? String(p.state) : null,
        passportPublic: Boolean(p.passport_public),
        suspendedAt: p.suspended_at ? String(p.suspended_at) : null,
        createdAt: String(p.created_at),
        enrollmentsCount: enrollCounts.get(id) ?? 0,
        credentialsCount: credCounts.get(id) ?? 0,
        ordersCount: orderCounts.get(id) ?? 0,
      };
    });

    return apiSuccess({ learners });
  } catch (err) {
    return apiError(err);
  }
}
