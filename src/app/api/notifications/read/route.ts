import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

const readSchema = z.object({
  id: z.string().uuid().optional(),
  all: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = readSchema.safeParse(await request.json());
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid request.", 400);

    const now = new Date().toISOString();
    let query = supabase
      .from("notifications")
      .update({ read_at: now })
      .eq("user_id", user.id)
      .is("read_at", null);

    if (parsed.data.id && !parsed.data.all) {
      query = query.eq("id", parsed.data.id);
    }

    const { error } = await query;
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess({ updated: true });
  } catch (err) {
    return apiError(err);
  }
}
