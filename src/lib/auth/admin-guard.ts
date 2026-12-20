import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/errors";

export const CATALOGUE_STAFF_ROLES = [
  "super_admin",
  "admin",
  "course_manager",
  "editor",
] as const;

export const SCHOOL_ADMIN_ROLES = [
  "super_admin",
  "admin",
  "course_manager",
] as const;

export interface VerifiedStaffContext {
  userId: string;
  email: string | null;
  roles: string[];
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>;
}

/**
 * Verifies authenticated session and server-side staff role from public.staff_roles.
 * Never trusts client headers or editable user metadata.
 */
export async function requireStaffSession(
  allowedRoles: readonly string[] = CATALOGUE_STAFF_ROLES
): Promise<VerifiedStaffContext> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    throw new AppError("INTEGRATION_UNCONFIGURED", "Database connection is not configured.", 503);
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new AppError("UNAUTHORIZED", "Please sign in with an authorized administrator account.", 401);
  }

  const { data: roleRows, error: roleError } = await supabase
    .from("staff_roles")
    .select("role")
    .eq("user_id", user.id);

  if (roleError) {
    throw new AppError("FORBIDDEN", "Unable to verify administrator privileges.", 403);
  }

  const roles = (roleRows ?? []).map((r) => String(r.role));
  const permitted = roles.some((r) => allowedRoles.includes(r));

  if (!permitted) {
    throw new AppError("FORBIDDEN", "Administrator role required for this action.", 403);
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    roles,
    supabase,
  };
}

export async function logStaffAudit(
  supabase: VerifiedStaffContext["supabase"],
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {}
) {
  try {
    await supabase.rpc("mw_log_admin_audit", {
      p_action: action,
      p_entity_type: entityType,
      p_entity_id: entityId,
      p_metadata: metadata,
    });
  } catch {
    // Non-fatal audit write failure should not roll back successful admin edit
  }
}
