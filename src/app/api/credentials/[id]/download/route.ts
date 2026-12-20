import { apiError, AppError } from "@/lib/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

/**
 * Private Certificate Download Endpoint — GET /api/credentials/[id]/download
 * Never serves public URLs. Requires valid authenticated owner OR authorized staff.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Please sign in to download your certificate.", 401);
    }

    const { data: cred } = await supabase
      .from("credentials")
      .select("id, user_id, public_code, storage_path, status")
      .eq("id", id)
      .maybeSingle();

    if (!cred) {
      throw new AppError("NOT_FOUND", "Certificate not found or access denied.", 404);
    }

    if (cred.status === "revoked") {
      throw new AppError("CONFLICT", "This credential has been revoked and cannot be downloaded.", 409);
    }
    if (cred.status === "superseded") {
      throw new AppError("CONFLICT", "This certificate version was superseded by an updated reissue.", 409);
    }
    if (cred.status === "expired") {
      throw new AppError("CONFLICT", "This credential has expired and cannot be downloaded.", 409);
    }
    if (cred.status !== "issued" || !cred.storage_path) {
      throw new AppError("CONFLICT", "Certificate PDF is still being prepared.", 409);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Private storage service is unconfigured.", 503);
    }

    const { data: signed, error } = await adminDb.storage
      .from("certificates-private")
      .createSignedUrl(String(cred.storage_path), 300);

    if (error || !signed?.signedUrl) {
      throw new AppError("INTERNAL_ERROR", "Unable to sign certificate download.", 500);
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: signed.signedUrl,
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (err) {
    return apiError(err);
  }
}
