import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const createQuestionSchema = z.object({
  courseVersionId: z.string().uuid(),
  topic: z.string().trim().min(2).max(120),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
  prompt: z.string().trim().min(8).max(1000),
  choices: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(10),
        text: z.string().trim().min(1).max(400),
      })
    )
    .length(4),
  correctId: z.string().trim().min(1).max(10),
  explanation: z.string().trim().max(1000).default(""),
  approved: z.boolean().default(true),
  lessonId: z.string().uuid().nullable().optional(),
});

export async function GET(request: Request) {
  try {
    await requireStaffSession();
    const { searchParams } = new URL(request.url);
    const courseVersionId = searchParams.get("courseVersionId");
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    let q = adminDb
      .from("questions")
      .select("id, course_version_id, topic, difficulty, prompt, choices, approved, lesson_id, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (courseVersionId) q = q.eq("course_version_id", courseVersionId);

    const { data, error } = await q;
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const parsed = createQuestionSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Provide a valid 4-option question.",
        400
      );
    }

    const d = parsed.data;
    if (!d.choices.some((c) => c.id === d.correctId)) {
      throw new AppError("VALIDATION_ERROR", "Correct answer ID must match one of the four options.", 400);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    const { data: qRow, error: qErr } = await adminDb
      .from("questions")
      .insert({
        course_version_id: d.courseVersionId,
        lesson_id: d.lessonId ?? null,
        topic: d.topic,
        difficulty: d.difficulty,
        prompt: d.prompt,
        choices: d.choices,
        approved: d.approved,
      })
      .select("id, topic, difficulty, prompt, choices, approved")
      .single();

    if (qErr || !qRow) throw new AppError("INTERNAL_ERROR", qErr?.message ?? "Insert failed.", 500);

    const { error: keyErr } = await adminDb
      .schema("mw_private")
      .from("question_keys")
      .insert({
        question_id: qRow.id,
        correct_id: d.correctId,
        explanation: d.explanation,
      });

    if (keyErr) {
      await adminDb.from("questions").delete().eq("id", qRow.id);
      throw new AppError("INTERNAL_ERROR", keyErr.message, 500);
    }

    await logStaffAudit(supabase, "question.created", "question", String(qRow.id), {
      courseVersionId: d.courseVersionId,
      topic: d.topic,
    });

    return apiSuccess(qRow, 201);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const { id } = (await request.json()) as { id?: string };
    if (!id) throw new AppError("VALIDATION_ERROR", "Question ID required.", 400);
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    await adminDb.schema("mw_private").from("question_keys").delete().eq("question_id", id);
    const { error } = await adminDb.from("questions").delete().eq("id", id);
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    await logStaffAudit(supabase, "question.deleted", "question", id, {});
    return apiSuccess({ deleted: true, id });
  } catch (err) {
    return apiError(err);
  }
}
