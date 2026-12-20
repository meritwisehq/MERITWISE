import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";

const ALLOWED_TYPES = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "application/pdf",
]);
const MAX_BYTES = 12 * 1024 * 1024; // 12 MB

export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "courses").replace(/[^a-z0-9-_]/gi, "");

    if (!(file instanceof File)) {
      throw new AppError("VALIDATION_ERROR", "Please select a file to upload.", 400);
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new AppError("VALIDATION_ERROR", "Allowed formats: WebP, PNG, JPEG, or PDF.", 400);
    }
    if (file.size > MAX_BYTES) {
      throw new AppError("VALIDATION_ERROR", "File exceeds the 12 MB upload limit.", 400);
    }

    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const objectPath = `${folder || "courses"}/${Date.now()}-${safeName}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error } = await supabase.storage
      .from("course-assets-public")
      .upload(objectPath, bytes, { contentType: file.type, upsert: false });

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    const { data: pub } = supabase.storage.from("course-assets-public").getPublicUrl(objectPath);
    await logStaffAudit(supabase, "asset.uploaded", "storage_object", objectPath, {
      contentType: file.type,
      bytes: file.size,
    });
    return apiSuccess({ path: objectPath, publicUrl: pub.publicUrl }, 201);
  } catch (err) {
    return apiError(err);
  }
}
