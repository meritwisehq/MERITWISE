import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";

const createSchema = z.discriminatedUnion("entity", [
  z.object({
    entity: z.literal("stage"),
    position: z.number().int().min(1),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(1000).optional().default(""),
  }),
  z.object({
    entity: z.literal("module"),
    stage_id: z.string().uuid().nullable().optional(),
    position: z.number().int().min(1),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(1000).optional().default(""),
  }),
  z.object({
    entity: z.literal("submodule"),
    module_id: z.string().uuid(),
    position: z.number().int().min(1),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(2000).optional().default(""),
    duration_seconds: z.number().int().min(0).optional().default(0),
    video_url: z.string().trim().max(1000).nullable().optional(),
    pdf_url: z.string().trim().max(1000).nullable().optional(),
  }),
  z.object({
    entity: z.literal("quiz"),
    module_id: z.string().uuid(),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(1000).optional().default(""),
    passing_percent: z.number().min(0).max(100).nullable().optional(),
    question_count: z.number().int().min(0).optional().default(0),
    duration_minutes: z.number().int().min(1).nullable().optional(),
  }),
  z.object({
    entity: z.literal("resource"),
    submodule_id: z.string().uuid().nullable().optional(),
    kind: z.enum(["video", "pdf_textbook", "resource", "syllabus"]),
    title: z.string().trim().min(1).max(200),
    url: z.string().trim().max(1000).nullable().optional(),
    storage_key: z.string().trim().max(500).nullable().optional(),
    duration_seconds: z.number().int().min(0).optional().default(0),
    position: z.number().int().min(1).optional().default(1),
    is_premium: z.boolean().optional().default(true),
  }),
]);

const deleteSchema = z.object({
  entity: z.enum(["stage", "module", "submodule", "quiz", "resource"]),
  item_id: z.string().uuid(),
});

const TABLE_BY_ENTITY = {
  stage: "course_stages",
  module: "modules",
  submodule: "submodules",
  quiz: "module_quizzes",
  resource: "course_resources",
} as const;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();

    const [stages, modules, submodules, quizzes, resources, stats] = await Promise.all([
      supabase.from("course_stages").select("*").eq("course_id", id).order("position"),
      supabase.from("modules").select("*").eq("course_id", id).order("position"),
      supabase.from("submodules").select("*").eq("course_id", id).order("position"),
      supabase.from("module_quizzes").select("*").eq("course_id", id),
      supabase.from("course_resources").select("*").eq("course_id", id).order("position"),
      supabase.from("course_curriculum_stats").select("*").eq("course_id", id).maybeSingle(),
    ]);

    return apiSuccess({
      stages: stages.data ?? [],
      modules: modules.data ?? [],
      submodules: submodules.data ?? [],
      quizzes: quizzes.data ?? [],
      resources: resources.data ?? [],
      stats: stats.data ?? null,
    });
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid curriculum item.", 400);
    }

    const { entity, ...fields } = parsed.data;
    const table = TABLE_BY_ENTITY[entity];
    const { data, error } = await supabase
      .from(table)
      .insert({ ...fields, course_id: id })
      .select("*")
      .single();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, `curriculum.${entity}_created`, table, String(data.id), { courseId: id });
    revalidateCataloguePaths();
    return apiSuccess(data, 201);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();
    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid delete request.", 400);
    }
    const table = TABLE_BY_ENTITY[parsed.data.entity];
    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", parsed.data.item_id)
      .eq("course_id", id);

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, `curriculum.${parsed.data.entity}_deleted`, table, parsed.data.item_id, {
      courseId: id,
    });
    revalidateCataloguePaths();
    return apiSuccess({ deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
