import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { revalidateCataloguePaths } from "@/lib/catalogue-revalidate";
import { courseMutationSchema } from "../route";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();
    const { data, error } = await supabase.from("courses").select("*").eq("id", id).single();
    if (error || !data) throw new AppError("NOT_FOUND", "Course not found.", 404);
    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();
    const body = await request.json();
    const parsed = courseMutationSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid course update.", 400);
    }

    const updatePayload = {
      ...parsed.data,
      ...(parsed.data.course_code !== undefined ? { external_id: parsed.data.course_code } : {}),
    };

    const { data, error } = await supabase
      .from("courses")
      .update(updatePayload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new AppError(
        error.code === "23505" ? "CONFLICT" : "INTERNAL_ERROR",
        error.code === "23505" ? "Another course already uses that code or slug." : error.message,
        error.code === "23505" ? 409 : 500
      );
    }

    // Automatically snapshot an immutable course_version when publishing without one
    if (data.status === "published" && !data.published_version_id) {
      try {
        await supabase.rpc("mw_publish_course_version", { p_course_id: id });
      } catch {
        // Price validation error is surfaced when using Publish Version Snapshot explicitly
      }
    }

    await logStaffAudit(supabase, "course.updated", "course", id, {
      fields: Object.keys(parsed.data),
      status: data.status,
    });
    revalidateCataloguePaths(String(data.slug));
    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { supabase } = await requireStaffSession();

    // Protect existing enrollments, payments, versions, and credentials — always archive instead of hard delete
    const { count: enrollmentCount } = await supabase
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("course_id", id);

    const { data: course } = await supabase
      .from("courses")
      .select("slug")
      .eq("id", id)
      .single();

    const { error } = await supabase
      .from("courses")
      .update({ status: "archived", enrollment_enabled: false })
      .eq("id", id);

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);

    await logStaffAudit(supabase, "course.archived", "course", id, {
      protectedEnrollments: enrollmentCount ?? 0,
    });
    revalidateCataloguePaths(course?.slug ? String(course.slug) : null);
    return apiSuccess({ id, archived: true, protectedEnrollments: enrollmentCount ?? 0 });
  } catch (err) {
    return apiError(err);
  }
}
