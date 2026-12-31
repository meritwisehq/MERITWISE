import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit, CATALOGUE_STAFF_ROLES } from "@/lib/auth/admin-guard";

const completeSchema = z.object({
  courseId: z.string().uuid(),
  submoduleId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(2).max(200),
  storageKey: z.string().trim().min(5).max(500),
  durationSeconds: z.number().int().nonnegative().default(0),
});

/**
 * POST /api/admin/audio/complete
 * Records a verified private Cloudflare R2 audio asset on course_resources.
 */
export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession(CATALOGUE_STAFF_ROLES);

    const parsed = completeSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid audio completion payload.", 400);
    }

    if (!parsed.data.storageKey.startsWith("courses/")) {
      throw new AppError("VALIDATION_ERROR", "Invalid R2 storage key prefix.", 400);
    }

    const { data: resource, error } = await supabase
      .from("course_resources")
      .insert({
        course_id: parsed.data.courseId,
        submodule_id: parsed.data.submoduleId ?? null,
        kind: "resource",
        title: parsed.data.title,
        storage_key: parsed.data.storageKey,
        stream_provider: "r2_private",
        duration_seconds: parsed.data.durationSeconds,
        is_premium: true,
      })
      .select("id, course_id, title, storage_key, stream_provider, duration_seconds")
      .single();

    if (error || !resource) {
      throw new AppError("INTERNAL_ERROR", error?.message ?? "Failed to record audio asset.", 500);
    }

    await logStaffAudit(supabase, "audio.attach", "course_resources", String(resource.id), {
      courseId: parsed.data.courseId,
      storageKey: parsed.data.storageKey,
    });

    return apiSuccess({ resource }, 201);
  } catch (err) {
    return apiError(err);
  }
}
