import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { verifyCourseAccess } from "@/lib/auth/course-access";

const enrollSchema = z.object({
  courseSlug: z.string().min(2).max(160),
});

/**
 * GET /api/enrollments
 * Lists the authenticated learner's active enrollments.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);
    }

    const { data, error } = await supabase
      .from("enrollments")
      .select("id, course_id, course_version_id, access_status, completed_at, expires_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    return apiSuccess({ enrollments: data ?? [] });
  } catch (err) {
    return apiError(err);
  }
}

/**
 * POST /api/enrollments
 * Under the all-inclusive paid course model (Option B), students cannot self-enroll
 * without a verified captured payment or an existing active entitlement/staff grant.
 * Returns the canonical enrollment if entitled, or directs to checkout.
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in with Google first.", 401);

    const parsed = enrollSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "A valid courseSlug is required.", 400);
    }

    const course = await getCourseBySlug(parsed.data.courseSlug);
    if (!course) throw new AppError("NOT_FOUND", "Course not found.", 404);

    const access = await verifyCourseAccess(course.id);
    if (!access.allowed) {
      throw new AppError(
        "FORBIDDEN",
        "Active paid enrollment is required for this course. Complete checkout first.",
        403
      );
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) {
      throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);
    }

    const { data: existing } = await adminDb
      .from("enrollments")
      .select("id, course_id, course_version_id, access_status, completed_at")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .eq("access_status", "active")
      .maybeSingle();

    if (existing) {
      return apiSuccess({ enrollment: existing, created: false });
    }

    if (!course.publishedVersionId) {
      throw new AppError("VALIDATION_ERROR", "Course does not have an active published version.", 400);
    }

    const { data: created, error } = await adminDb
      .from("enrollments")
      .insert({
        user_id: user.id,
        course_id: course.id,
        course_version_id: course.publishedVersionId,
        access_status: "active",
      })
      .select("id, course_id, course_version_id, access_status, completed_at")
      .single();

    if (error || !created) {
      throw new AppError("INTERNAL_ERROR", error?.message ?? "Could not create enrollment.", 500);
    }

    return apiSuccess({ enrollment: created, created: true }, 201);
  } catch (err) {
    return apiError(err);
  }
}
