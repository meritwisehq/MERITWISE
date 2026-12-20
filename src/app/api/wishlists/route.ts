import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

const wishlistSchema = z.object({ courseId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in to save courses.", 401);
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = wishlistSchema.safeParse(await request.json());
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid course ID.", 400);

    const { error } = await supabase
      .from("wishlists")
      .upsert(
        { user_id: user.id, course_id: parsed.data.courseId },
        { onConflict: "user_id,course_id" }
      );
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess({ saved: true, courseId: parsed.data.courseId });
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const parsed = wishlistSchema.safeParse(await request.json());
    if (!parsed.success) throw new AppError("VALIDATION_ERROR", "Invalid course ID.", 400);

    const { error } = await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", user.id)
      .eq("course_id", parsed.data.courseId);
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess({ saved: false, courseId: parsed.data.courseId });
  } catch (err) {
    return apiError(err);
  }
}
