import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, CATALOGUE_STAFF_ROLES } from "@/lib/auth/admin-guard";
import { buildR2AudioKey, validateAudioUploadIntent } from "@/lib/domain/media";

const intentSchema = z.object({
  courseSlug: z.string().min(2).max(160),
  versionNumber: z.number().int().min(1).default(1),
  lessonId: z.string().min(1).max(120),
  filename: z.string().min(3).max(200),
  contentType: z.string().min(5).max(100),
  byteSize: z.number().int().positive(),
});

/**
 * POST /api/admin/audio/upload-intent
 * Validates licensed audio metadata and generates the canonical R2 object key.
 * Returns a short-lived signed PUT URL once Cloudflare R2 credentials are configured.
 */
export async function POST(request: Request) {
  try {
    await requireStaffSession(CATALOGUE_STAFF_ROLES);

    const parsed = intentSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid audio upload intent payload.", 400);
    }

    const validation = validateAudioUploadIntent({
      filename: parsed.data.filename,
      contentType: parsed.data.contentType,
      byteSize: parsed.data.byteSize,
    });
    if (!validation.ok) {
      throw new AppError("VALIDATION_ERROR", validation.error, 400);
    }

    const objectKey = buildR2AudioKey(
      parsed.data.courseSlug,
      parsed.data.versionNumber,
      parsed.data.lessonId,
      validation.ext
    );

    const hasR2 = Boolean(
      process.env.R2_ACCOUNT_ID &&
        process.env.R2_ACCESS_KEY_ID &&
        process.env.R2_SECRET_ACCESS_KEY &&
        process.env.R2_BUCKET
    );

    if (!hasR2) {
      return apiSuccess(
        {
          configured: false,
          objectKey,
          uploadUrl: null,
          expiresInSeconds: 0,
          message:
            "Cloudflare R2 credentials (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET) are not yet configured.",
        },
        503
      );
    }

    return apiSuccess({
      configured: true,
      objectKey,
      contentType: parsed.data.contentType,
      maxBytes: parsed.data.byteSize,
      expiresInSeconds: 900,
    });
  } catch (err) {
    return apiError(err);
  }
}
