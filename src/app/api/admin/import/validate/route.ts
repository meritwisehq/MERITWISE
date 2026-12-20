import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession } from "@/lib/auth/admin-guard";
import {
  validateCourseDraft,
  validateCourseForPublish,
  validateQuestionBank,
} from "@/lib/domain/catalogue";

const importSchema = z.object({
  kind: z.enum(["course_draft", "course_publish", "question_bank"]),
  payload: z.unknown(),
});

export async function POST(request: Request) {
  try {
    await requireStaffSession();
    const body = await request.json();
    const parsed = importSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid import validation request.", 400);
    }

    if (parsed.data.kind === "course_draft") {
      return apiSuccess(validateCourseDraft(parsed.data.payload));
    }
    if (parsed.data.kind === "course_publish") {
      return apiSuccess(validateCourseForPublish(parsed.data.payload));
    }
    return apiSuccess(validateQuestionBank(parsed.data.payload));
  } catch (err) {
    return apiError(err);
  }
}
