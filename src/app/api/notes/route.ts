import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

const deleteSchema = z.object({
  id: z.string().uuid(),
  kind: z.enum(["note", "bookmark"]),
});

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = deleteSchema.safeParse(await request.json());
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid request.", 400);

    const table = parsed.data.kind === "note" ? "lesson_notes" : "bookmarks";
    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", user.id);

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return apiError(err);
  }
}
