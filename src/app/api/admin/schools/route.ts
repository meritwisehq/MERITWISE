import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, SCHOOL_ADMIN_ROLES, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

const schoolSchema = z.object({
  code: z.string().trim().min(2).max(32),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  name: z.string().trim().min(2).max(160),
  display_category: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().default(""),
  sort_order: z.number().int().min(0).max(9999).optional().default(0),
  active: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    const { supabase } = await requireStaffSession();
    const { data, error } = await supabase
      .from("schools")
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
    const parsed = schoolSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid school payload.", 400);
    }
    const { data, error } = await supabase
      .from("schools")
      .insert(parsed.data)
      .select("*")
      .single();
    if (error) {
      throw new AppError(
        error.code === "23505" ? "CONFLICT" : "INTERNAL_ERROR",
        error.code === "23505" ? "A school with that code or slug already exists." : error.message,
        error.code === "23505" ? 409 : 500
      );
    }
    await logStaffAudit(supabase, "school.created", "school", String(data.id), { code: data.code, name: data.name });
    revalidateCataloguePaths();
    return apiSuccess(data, 201);
  } catch (err) {
    return apiError(err);
  }
}
