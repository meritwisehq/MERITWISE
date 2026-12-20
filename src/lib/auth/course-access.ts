import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface CourseAccessCheckResult {
  allowed: boolean;
  reason: "staff" | "entitled" | "unauthenticated" | "unpaid" | "revoked" | "expired" | "not_found";
  userId: string | null;
  enrollmentId: string | null;
  courseVersionId: string | null;
  isStaff: boolean;
}

/**
 * Pure policy evaluator used by both runtime API handlers and unit tests.
 */
export function evaluateEntitlementAccess(params: {
  userId: string | null;
  isStaff: boolean;
  entitlement: {
    active: boolean;
    revoked_at: string | null;
    expires_at: string | null;
    course_id: string | null;
    course_version_id: string | null;
  } | null;
  targetCourseId: string;
  now?: Date;
}): { allowed: boolean; reason: CourseAccessCheckResult["reason"] } {
  if (!params.userId) return { allowed: false, reason: "unauthenticated" };
  if (params.isStaff) return { allowed: true, reason: "staff" };
  if (!params.entitlement) return { allowed: false, reason: "unpaid" };
  if (params.entitlement.revoked_at || !params.entitlement.active) {
    return { allowed: false, reason: "revoked" };
  }
  const now = params.now ?? new Date();
  if (params.entitlement.expires_at && new Date(params.entitlement.expires_at) <= now) {
    return { allowed: false, reason: "expired" };
  }
  if (params.entitlement.course_id && params.entitlement.course_id !== params.targetCourseId) {
    return { allowed: false, reason: "unpaid" };
  }
  return { allowed: true, reason: "entitled" };
}

/**
 * Authoritative server-side ownership & entitlement verifier.
 * Never trusts client-supplied user IDs or frontend lock flags.
 */
export async function verifyCourseAccess(courseId: string): Promise<CourseAccessCheckResult> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      allowed: false,
      reason: "unauthenticated",
      userId: null,
      enrollmentId: null,
      courseVersionId: null,
      isStaff: false,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      allowed: false,
      reason: "unauthenticated",
      userId: null,
      enrollmentId: null,
      courseVersionId: null,
      isStaff: false,
    };
  }

  const [staffRes, entRes, enrRes] = await Promise.all([
    supabase.from("staff_roles").select("role").eq("user_id", user.id).limit(1),
    supabase
      .from("entitlements")
      .select("id, active, revoked_at, expires_at, course_id, course_version_id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .order("granted_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("enrollments")
      .select("id, course_version_id, access_status")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .order("enrolled_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const isStaff = (staffRes.data ?? []).length > 0;
  const evaluation = evaluateEntitlementAccess({
    userId: user.id,
    isStaff,
    entitlement: entRes.data
      ? {
          active: Boolean(entRes.data.active),
          revoked_at: entRes.data.revoked_at ? String(entRes.data.revoked_at) : null,
          expires_at: entRes.data.expires_at ? String(entRes.data.expires_at) : null,
          course_id: entRes.data.course_id ? String(entRes.data.course_id) : null,
          course_version_id: entRes.data.course_version_id ? String(entRes.data.course_version_id) : null,
        }
      : null,
    targetCourseId: courseId,
  });

  return {
    allowed: evaluation.allowed,
    reason: evaluation.reason,
    userId: user.id,
    enrollmentId: enrRes.data ? String(enrRes.data.id) : null,
    courseVersionId:
      entRes.data?.course_version_id
        ? String(entRes.data.course_version_id)
        : enrRes.data?.course_version_id
          ? String(enrRes.data.course_version_id)
          : null,
    isStaff,
  };
}
