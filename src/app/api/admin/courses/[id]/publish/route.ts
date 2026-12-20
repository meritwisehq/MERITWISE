import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, SCHOOL_ADMIN_ROLES, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

/**
 * Atomic immutable course version publisher.
 * Snapshots pricing & assessment policy into public.course_versions so existing
 * paid enrollments remain pinned to the version they purchased.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession(SCHOOL_ADMIN_ROLES);

    const { data: versionId, error } = await supabase.rpc("mw_publish_course_version", {
      p_course_id: id,
    });

    if (error) {
      const msg = error.message || "Unable to publish course version.";
      const status = msg.includes("VALIDATION_ERROR") ? 400 : msg.includes("NOT_FOUND") ? 404 : 500;
      throw new AppError(status === 400 ? "VALIDATION_ERROR" : status === 404 ? "NOT_FOUND" : "INTERNAL_ERROR", msg, status);
    }

    const { data: course } = await supabase.from("courses").select("slug").eq("id", id).single();
    await logStaffAudit(supabase, "course.version_published", "course", id, {
      versionId,
    });
    revalidateCataloguePaths(course?.slug ? String(course.slug) : null);

    return apiSuccess({ courseId: id, publishedVersionId: versionId });
  } catch (err) {
    return apiError(err);
  }
}
