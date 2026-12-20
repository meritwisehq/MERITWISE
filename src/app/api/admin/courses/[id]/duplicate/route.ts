import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();

    const { data: original, error: loadErr } = await supabase
      .from("courses")
      .select("*")
      .eq("id", id)
      .single();

    if (loadErr || !original) {
      throw new AppError("NOT_FOUND", "Source course not found.", 404);
    }

    const stamp = Date.now().toString(36).slice(-5);
    const cloneCode = original.course_code ? `${original.course_code}-COPY-${stamp.toUpperCase()}` : null;
    const cloneSlug = `${original.slug}-copy-${stamp}`;

    const insertPayload = {
      course_code: cloneCode,
      external_id: cloneCode,
      slug: cloneSlug,
      school_id: original.school_id,
      category_id: original.category_id,
      title: `${original.title} (Copy)`,
      subtitle: original.subtitle,
      tagline: original.tagline,
      short_description: original.short_description,
      detailed_overview: original.detailed_overview,
      level: original.level,
      difficulty_label: original.difficulty_label,
      learning_format: original.learning_format,
      language: original.language,
      status: "draft",
      display_order: Number(original.display_order ?? 0) + 1,
      enrollment_enabled: false,
      is_featured: false,
      is_bestseller: false,
      is_new: false,
      thumbnail_url: original.thumbnail_url,
      banner_url: original.banner_url,
      promo_video_url: original.promo_video_url,
      syllabus_pdf_url: original.syllabus_pdf_url,
      instructor_name: original.instructor_name,
      instructor_headline: original.instructor_headline,
      instructor_bio: original.instructor_bio,
      original_price_paise: original.original_price_paise,
      selling_price_paise: original.selling_price_paise,
      discount_percent: original.discount_percent,
      coupon_eligible: original.coupon_eligible,
      currency: "INR",
      access_validity: original.access_validity,
      certificate_eligible: false,
      certificate_title: original.certificate_title,
      certificate_template: original.certificate_template,
      min_pass_percent: original.min_pass_percent,
      completion_criteria: original.completion_criteria,
      learning_objectives: original.learning_objectives,
      learning_outcomes: original.learning_outcomes,
      skills_covered: original.skills_covered,
      prerequisites: original.prerequisites,
      target_audience: original.target_audience,
      career_opportunities: original.career_opportunities,
      tools_technologies: original.tools_technologies,
      faqs: original.faqs,
      meta_title: original.meta_title,
      meta_description: original.meta_description,
      og_title: original.og_title,
      og_description: original.og_description,
      og_image_url: original.og_image_url,
    };

    const { data: clone, error: insertErr } = await supabase
      .from("courses")
      .insert(insertPayload)
      .select("*")
      .single();

    if (insertErr) throw new AppError("INTERNAL_ERROR", insertErr.message, 500);

    await logStaffAudit(supabase, "course.duplicated", "course", String(clone.id), {
      sourceId: id,
    });
    revalidateCataloguePaths(String(clone.slug));
    return apiSuccess(clone, 201);
  } catch (err) {
    return apiError(err);
  }
}
