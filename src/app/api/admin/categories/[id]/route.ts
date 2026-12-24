import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, SCHOOL_ADMIN_ROLES, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

const imageUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (val) => val === "" || /^(\/[^\s]*|https:\/\/[^\s]+)$/.test(val),
    "Image URL must be an https:// URL or a relative path starting with /."
  )
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional();

const patchSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  image_url: imageUrlSchema,
  sort_order: z.number().int().min(0).max(9999).optional(),
  school_id: z.string().uuid().nullable().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession(SCHOOL_ADMIN_ROLES);
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid category update.", 400);
    }
    const { data, error } = await supabase
      .from("categories")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, "category.updated", "category", id, parsed.data);
    revalidateCataloguePaths();
    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession(SCHOOL_ADMIN_ROLES);
    const { count } = await supabase
      .from("courses")
      .select("id", { count: "exact", head: true })
      .eq("category_id", id);
    if ((count ?? 0) > 0) {
      const { error } = await supabase.from("categories").update({ active: false }).eq("id", id);
      if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
      await logStaffAudit(supabase, "category.deactivated", "category", id, { linkedCourses: count });
      revalidateCataloguePaths();
      return apiSuccess({ id, deactivated: true });
    }
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, "category.deleted", "category", id);
    revalidateCataloguePaths();
    return apiSuccess({ id, deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
