import { z } from "zod";
import { parseDrivePdfUrl, parseYouTubeUrl } from "@/lib/domain/media";
import { sanitizeCsvCell } from "@/lib/utils";

/**
 * Course Draft & Question Bank Validation Schemas.
 * Directly honors MERITWISE/examples/course.draft.json and questions.private.json:
 * - Draft validation passes with empty media fields.
 * - Publish validation fails cleanly with exact field paths when required media is missing.
 */

export const lessonImportSchema = z.object({
  externalId: z.string().min(2).max(80),
  position: z.number().int().min(1),
  title: z.string().min(2).max(160),
  kind: z.enum(["video", "audio", "reading"]),
  required: z.boolean().default(true),
  youtubeUrl: z.string().nullable().optional(),
  audioKey: z.string().nullable().optional(),
  notesDrivePdf: z.string().nullable().optional(),
  slidesDrivePdf: z.string().nullable().optional(),
  topic: z.string().min(1).max(80).optional(),
  durationSeconds: z.number().int().min(1).max(86400).optional(),
  transcript: z.string().nullable().optional(),
  equivalentTrack: z.enum(["audio", "video"]).nullable().optional(),
});

export const moduleImportSchema = z.object({
  title: z.string().min(2).max(160),
  position: z.number().int().min(1),
  lessons: z.array(lessonImportSchema).min(1),
});

export const courseImportSchema = z.object({
  schemaVersion: z.literal(1),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  externalId: z.string().min(2).max(80),
  title: z.string().min(3).max(160),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  language: z.string().min(2).max(16).default("en-IN"),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  category: z.string().min(2).max(80),
  learningFeePaise: z.literal(0), // Self-paced learning is ALWAYS free
  certificationFeePaise: z.number().int().min(0).max(10_000_000),
  currency: z.literal("INR"),
  assessment: z.object({
    questions: z.number().int().min(5).max(200),
    passPercent: z.number().min(40).max(100),
    durationMinutes: z.number().int().min(5).max(240),
    cooldownMinutes: z.number().int().min(0).max(10080),
  }),
  modules: z.array(moduleImportSchema).min(1),
});

export type CourseImport = z.infer<typeof courseImportSchema>;

export interface ValidationIssue {
  path: string;
  message: string;
}

export function validateCourseDraft(input: unknown):
  | { ok: true; data: CourseImport }
  | { ok: false; issues: ValidationIssue[] } {
  const result = courseImportSchema.safeParse(input);
  if (!result.success) {
    return {
      ok: false,
      issues: result.error.issues.map((i) => ({
        path: i.path.join(".") || "(root)",
        message: i.message,
      })),
    };
  }
  return { ok: true, data: result.data };
}

/**
 * Strict publish readiness validation.
 * Checks required lesson existence, media validity, Drive PDF (non-PPT) compliance, and YouTube IDs.
 */
export function validateCourseForPublish(
  input: unknown,
  options?: { approvedQuestionCount?: number }
): { ok: true; data: CourseImport } | { ok: false; issues: ValidationIssue[] } {
  const draftCheck = validateCourseDraft(input);
  if (!draftCheck.ok) return draftCheck;

  const course = draftCheck.data;
  const issues: ValidationIssue[] = [];
  let requiredCount = 0;

  course.modules.forEach((mod, mIdx) => {
    mod.lessons.forEach((lesson, lIdx) => {
      const base = `modules.${mIdx}.lessons.${lIdx}`;
      if (lesson.required) requiredCount++;

      if (lesson.kind === "video") {
        if (!lesson.youtubeUrl) {
          issues.push({ path: `${base}.youtubeUrl`, message: "Video lesson requires a YouTube URL before publishing." });
        } else {
          const parsed = parseYouTubeUrl(lesson.youtubeUrl);
          if (!parsed.ok) issues.push({ path: `${base}.youtubeUrl`, message: parsed.error });
        }
      }

      if (lesson.kind === "audio" && !lesson.audioKey) {
        issues.push({ path: `${base}.audioKey`, message: "Audio lesson requires an uploaded R2 audio key before publishing." });
      }

      if (lesson.notesDrivePdf) {
        const notes = parseDrivePdfUrl(lesson.notesDrivePdf, "notes");
        if (!notes.ok) issues.push({ path: `${base}.notesDrivePdf`, message: notes.error });
      }

      if (lesson.slidesDrivePdf) {
        const slides = parseDrivePdfUrl(lesson.slidesDrivePdf, "slides");
        if (!slides.ok) issues.push({ path: `${base}.slidesDrivePdf`, message: slides.error });
      }
    });
  });

  if (requiredCount === 0) {
    issues.push({
      path: "modules",
      message: "At least one required lesson is mandatory before publishing a course.",
    });
  }

  if (
    typeof options?.approvedQuestionCount === "number" &&
    options.approvedQuestionCount < course.assessment.questions
  ) {
    issues.push({
      path: "assessment.questions",
      message: `Approved question bank has ${options.approvedQuestionCount} questions, fewer than the required ${course.assessment.questions}.`,
    });
  }

  if (issues.length > 0) {
    return { ok: false, issues };
  }
  return { ok: true, data: course };
}

export const questionChoiceSchema = z.object({
  id: z.string().min(1).max(16),
  text: z.string().min(1).max(600),
});

export const questionImportItemSchema = z
  .object({
    externalId: z.string().min(2).max(80),
    topic: z.string().min(1).max(80),
    difficulty: z.enum(["beginner", "intermediate", "advanced"]),
    lessonExternalId: z.string().nullable().optional(),
    prompt: z.string().min(5).max(1200),
    choices: z.array(questionChoiceSchema).min(2).max(6),
    correctId: z.string().min(1).max(16),
    explanation: z.string().min(2).max(1500),
  })
  .refine((q) => q.choices.some((c) => c.id === q.correctId), {
    message: "correctId must match one of the provided choice ids.",
    path: ["correctId"],
  })
  .refine((q) => new Set(q.choices.map((c) => c.id)).size === q.choices.length, {
    message: "Choice ids must be unique within a question.",
    path: ["choices"],
  });

export const questionBankImportSchema = z.object({
  schemaVersion: z.literal(1),
  courseExternalId: z.string().min(2).max(80),
  questions: z.array(questionImportItemSchema).min(1),
});

export type QuestionBankImport = z.infer<typeof questionBankImportSchema>;

export function validateQuestionBank(input: unknown):
  | { ok: true; data: QuestionBankImport; duplicateIds: string[] }
  | { ok: false; issues: ValidationIssue[] } {
  const result = questionBankImportSchema.safeParse(input);
  if (!result.success) {
    return {
      ok: false,
      issues: result.error.issues.map((i) => ({
        path: i.path.join(".") || "(root)",
        message: i.message,
      })),
    };
  }
  const seen = new Set<string>();
  const duplicateIds: string[] = [];
  for (const q of result.data.questions) {
    if (seen.has(q.externalId)) duplicateIds.push(q.externalId);
    seen.add(q.externalId);
  }
  return { ok: true, data: result.data, duplicateIds };
}

export function exportRowsToSafeCsv(headers: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const lines = [headers.map(sanitizeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(sanitizeCsvCell).join(","));
  }
  return lines.join("\r\n");
}
