import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

const faqItemSchema = z.object({ q: z.string().trim().min(1), a: z.string().trim().min(1) });

export const courseMutationSchema = z.object({
  course_code: z.string().trim().min(2).max(40).nullable().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .optional(),
  school_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2).max(200).optional(),
  subtitle: z.string().trim().max(400).optional(),
  tagline: z.string().trim().max(300).nullable().optional(),
  short_description: z.string().trim().max(1200).nullable().optional(),
  detailed_overview: z.string().trim().max(6000).nullable().optional(),
  level: z.enum(["beginner", "intermediate", "advanced", "beginner_to_advanced"]).optional(),
  difficulty_label: z.string().trim().max(80).optional(),
  learning_format: z.string().trim().max(60).optional(),
  language: z.string().trim().max(60).optional(),
  status: z.enum(["draft", "published", "coming_soon", "archived"]).optional(),
  display_order: z.number().int().min(0).max(99999).optional(),
  enrollment_enabled: z.boolean().optional(),
  is_featured: z.boolean().optional(),
  is_bestseller: z.boolean().optional(),
  is_new: z.boolean().optional(),
  thumbnail_url: z.string().trim().max(1000).nullable().optional(),
  banner_url: z.string().trim().max(1000).nullable().optional(),
  promo_video_url: z.string().trim().max(1000).nullable().optional(),
  syllabus_pdf_url: z.string().trim().max(1000).nullable().optional(),
  instructor_name: z.string().trim().max(160).nullable().optional(),
  instructor_headline: z.string().trim().max(240).nullable().optional(),
  instructor_bio: z.string().trim().max(2000).nullable().optional(),
  original_price_paise: z.number().int().min(0).nullable().optional(),
  selling_price_paise: z.number().int().min(0).nullable().optional(),
  discount_percent: z.number().min(0).max(100).nullable().optional(),
  coupon_eligible: z.boolean().optional(),
  currency: z.literal("INR").optional(),
  access_validity: z.string().trim().max(120).nullable().optional(),
  total_duration_seconds: z.number().int().min(0).nullable().optional(),
  certificate_eligible: z.boolean().optional(),
  certificate_title: z.string().trim().max(200).nullable().optional(),
  certificate_template: z.string().trim().max(120).nullable().optional(),
  min_pass_percent: z.number().min(0).max(100).nullable().optional(),
  completion_criteria: z.string().trim().max(1000).nullable().optional(),
  learning_objectives: z.array(z.string().trim()).optional(),
  learning_outcomes: z.array(z.string().trim()).optional(),
  skills_covered: z.array(z.string().trim()).optional(),
  prerequisites: z.array(z.string().trim()).optional(),
  target_audience: z.array(z.string().trim()).optional(),
  career_opportunities: z.array(z.string().trim()).optional(),
  tools_technologies: z.array(z.string().trim()).optional(),
  faqs: z.array(faqItemSchema).optional(),
  meta_title: z.string().trim().max(160).nullable().optional(),
  meta_description: z.string().trim().max(320).nullable().optional(),
  og_title: z.string().trim().max(160).nullable().optional(),
  og_description: z.string().trim().max(320).nullable().optional(),
  og_image_url: z.string().trim().max(1000).nullable().optional(),
  structured_data: z.record(z.unknown()).nullable().optional(),
});

const bulkSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("bulk_status"),
    ids: z.array(z.string().uuid()).min(1).max(200),
    status: z.enum(["draft", "published", "coming_soon", "archived"]),
  }),
  z.object({
    action: z.literal("reorder"),
    order: z.array(z.object({ id: z.string().uuid(), display_order: z.number().int().min(0) })).min(1),
  }),
]);

export async function GET() {
  try {
    const { supabase } = await requireStaffSession();
    const [coursesRes, statsRes] = await Promise.all([
      supabase
        .from("courses")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase.from("course_curriculum_stats").select("*"),
    ]);
    if (coursesRes.error) throw new AppError("INTERNAL_ERROR", coursesRes.error.message, 500);
    return apiSuccess({
      courses: coursesRes.data ?? [],
      stats: statsRes.data ?? [],
    });
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const body = await request.json();
    const parsed = courseMutationSchema.safeParse(body);
    if (!parsed.success || !parsed.data.title || !parsed.data.slug) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.success
          ? "Title and slug are required."
          : parsed.error.issues[0]?.message ?? "Invalid course payload.",
        400
      );
    }

    const payload = {
      ...parsed.data,
      external_id: parsed.data.course_code ?? undefined,
      subtitle: parsed.data.subtitle ?? parsed.data.tagline ?? "",
      currency: "INR" as const,
      status: parsed.data.status ?? "draft",
      enrollment_enabled: parsed.data.enrollment_enabled ?? false,
      is_featured: parsed.data.is_featured ?? false,
    };

    const { data, error } = await supabase
      .from("courses")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      throw new AppError(
        error.code === "23505" ? "CONFLICT" : "INTERNAL_ERROR",
        error.code === "23505" ? "A course with that course ID or slug already exists." : error.message,
        error.code === "23505" ? 409 : 500
      );
    }

    await logStaffAudit(supabase, "course.created", "course", String(data.id), {
      course_code: data.course_code,
      slug: data.slug,
      status: data.status,
    });
    revalidateCataloguePaths(String(data.slug));
    return apiSuccess(data, 201);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const body = await request.json();
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid bulk update payload.", 400);
    }

    if (parsed.data.action === "bulk_status") {
      const { error } = await supabase
        .from("courses")
        .update({ status: parsed.data.status })
        .in("id", parsed.data.ids);
      if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
      await logStaffAudit(supabase, "course.bulk_status", "course", "bulk", {
        ids: parsed.data.ids,
        status: parsed.data.status,
      });
    } else {
      for (const item of parsed.data.order) {
        const { error } = await supabase
          .from("courses")
          .update({ display_order: item.display_order })
          .eq("id", item.id);
        if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
      }
      await logStaffAudit(supabase, "course.reordered", "course", "bulk", {
        count: parsed.data.order.length,
      });
    }

    revalidateCataloguePaths();
    return apiSuccess({ ok: true });
  } catch (err) {
    return apiError(err);
  }
}
