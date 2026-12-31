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

const categorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(""),
  image_url: imageUrlSchema,
  sort_order: z.number().int().min(0).max(9999).optional().default(0),
  school_id: z.string().uuid().nullable().optional(),
  active: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    const { supabase } = await requireStaffSession();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession(SCHOOL_ADMIN_ROLES);
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid category payload.", 400);
    }
    const { data, error } = await supabase
      .from("categories")
      .insert(parsed.data)
      .select("*")
      .single();
    if (error) {
      throw new AppError(
        error.code === "23505" ? "CONFLICT" : "INTERNAL_ERROR",
        error.code === "23505" ? "A category with that slug already exists." : error.message,
        error.code === "23505" ? 409 : 500
      );
    }
    await logStaffAudit(supabase, "category.created", "category", String(data.id), { slug: data.slug });
    revalidateCataloguePaths();
    return apiSuccess(data, 201);
  } catch (err) {
    return apiError(err);
  }
}
