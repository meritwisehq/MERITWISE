import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { resolveSignedMedia, type ProtectedStreamProvider } from "@/lib/media/protected-delivery";

/**
 * Protected Media Signing Endpoint — GET /api/media/[resourceId]
 * Strictly verifies session + active paid entitlement before returning any
 * short-lived playback token or private R2 presigned URL.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resourceId: string }> }
) {
  try {
    const { resourceId } = await params;
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Please sign in and enroll to access this lesson resource.", 401);
    }

    const { data: resource } = await supabase
      .from("course_resources")
      .select("id, course_id, kind, title, stream_provider, stream_asset_id, storage_key")
      .eq("id", resourceId)
      .maybeSingle();

    if (!resource) {
      throw new AppError("NOT_FOUND", "Resource unavailable or requires active course enrollment.", 404);
    }

    const access = await verifyCourseAccess(String(resource.course_id));
    if (!access.allowed) {
      throw new AppError(
        "FORBIDDEN",
        "An active paid course enrollment is required to access this material.",
        403
      );
    }

    const signed = resolveSignedMedia({
      provider: (resource.stream_provider as ProtectedStreamProvider | null) ?? null,
      assetId: resource.stream_asset_id ? String(resource.stream_asset_id) : null,
      storageKey: resource.storage_key ? String(resource.storage_key) : null,
      ttlSeconds: 900,
    });

    if (!signed) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Protected media delivery is not yet configured for this resource.",
        503
      );
    }

    return apiSuccess(signed);
  } catch (err) {
    return apiError(err);
  }
}
