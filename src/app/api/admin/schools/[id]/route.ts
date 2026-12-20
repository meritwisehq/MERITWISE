import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, SCHOOL_ADMIN_ROLES, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

const patchSchema = z.object({
  code: z.string().trim().min(2).max(32).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  name: z.string().trim().min(2).max(160).optional(),
  display_category: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  sort_order: z.number().int().min(0).max(9999).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession(SCHOOL_ADMIN_ROLES);
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid school update.", 400);
    }
    const { data, error } = await supabase
      .from("schools")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, "school.updated", "school", id, parsed.data);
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
      .eq("school_id", id);
    if ((count ?? 0) > 0) {
      // Soft-deactivate instead of deleting when courses reference this school
      const { error } = await supabase.from("schools").update({ active: false }).eq("id", id);
      if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
      await logStaffAudit(supabase, "school.deactivated", "school", id, { linkedCourses: count });
      revalidateCataloguePaths();
      return apiSuccess({ id, deactivated: true, linkedCourses: count });
    }
    const { error } = await supabase.from("schools").delete().eq("id", id);
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, "school.deleted", "school", id);
    revalidateCataloguePaths();
    return apiSuccess({ id, deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
