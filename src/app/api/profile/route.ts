import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { getStudentProfile } from "@/lib/data/student-activity";

const profileUpdateSchema = z.object({
  displayName: z.string().trim().max(120).optional(),
  certificateName: z.string().trim().max(120).optional(),
  handle: z
    .string()
    .trim()
    .max(40)
    .regex(/^[a-z0-9_-]*$/, "Handle may only contain lowercase letters, numbers, hyphens, and underscores.")
    .optional(),
  college: z.string().trim().max(160).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  dailyGoalMinutes: z.union([z.literal(15), z.literal(30), z.literal(60)]).optional(),
  passportPublic: z.boolean().optional(),
  leaderboardOptIn: z.boolean().optional(),
});

export async function GET() {
  try {
    const profile = await getStudentProfile();
    if (!profile) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);
    return apiSuccess(profile);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in to save your profile.", 401);

    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid profile values.",
        400
      );
    }

    const d = parsed.data;
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (d.displayName !== undefined) updates.display_name = d.displayName || null;
    if (d.certificateName !== undefined) updates.certificate_name = d.certificateName || null;
    if (d.handle !== undefined) updates.handle = d.handle || null;
    if (d.college !== undefined) updates.college = d.college || null;
    if (d.city !== undefined) updates.city = d.city || null;
    if (d.state !== undefined) updates.state = d.state || null;
    if (d.dailyGoalMinutes !== undefined) updates.daily_goal_minutes = d.dailyGoalMinutes;
    if (d.passportPublic !== undefined) updates.passport_public = d.passportPublic;
    if (d.leaderboardOptIn !== undefined) updates.leaderboard_opt_in = d.leaderboardOptIn;

    const { error } = await supabase.from("profiles").update(updates).eq("id", user.id);
    if (error) {
      if (error.code === "23505") {
        throw new AppError("CONFLICT", "That skill passport handle is already taken.", 409);
      }
      throw new AppError("INTERNAL_ERROR", error.message, 500);
    }

    const updated = await getStudentProfile();
    return apiSuccess(updated);
  } catch (err) {
    return apiError(err);
  }
}
