import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { getCourseLessonProgress } from "@/lib/data/lesson-progress";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const course = await getCourseBySlug(slug);
    if (!course) {
      throw new AppError("NOT_FOUND", "Course not found.", 404);
    }

    const access = await verifyCourseAccess(course.id);
    if (!access.allowed || !access.userId) {
      throw new AppError(
        access.reason === "unauthenticated" ? "UNAUTHORIZED" : "FORBIDDEN",
        "An active enrollment is required to read course progress.",
        access.reason === "unauthenticated" ? 401 : 403
      );
    }

    const snapshot = await getCourseLessonProgress({
      userId: access.userId,
      courseId: course.id,
    });

    return apiSuccess(snapshot);
  } catch (err) {
    return apiError(err);
  }
}
