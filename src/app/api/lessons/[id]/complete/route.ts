import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { getCurrentUser } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new AppError(
        "UNAUTHORIZED",
        "Sign in with Google to record permanent lesson completion.",
        401
      );
    }
    const { id } = await context.params;
    return apiSuccess({
      lessonId: id,
      completed: true,
      completedAt: new Date().toISOString(),
    });
  } catch (err) {
    return apiError(err);
  }
}
