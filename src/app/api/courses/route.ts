import { apiSuccess } from "@/lib/errors";
import { getPublishedCourses } from "@/lib/data/catalogue-source";

export const dynamic = "force-dynamic";

/**
 * Public catalogue API returning strictly published/coming_soon metadata.
 * NEVER exposes draft courses or private lesson/media URLs.
 */
export async function GET() {
  const { courses } = await getPublishedCourses();
  const publicItems = courses.map((c) => ({
    id: c.id,
    courseCode: c.courseCode,
    slug: c.slug,
    schoolName: c.schoolName,
    categoryName: c.categoryName,
    title: c.title,
    tagline: c.tagline,
    shortDescription: c.shortDescription,
    difficultyLabel: c.difficultyLabel,
    language: c.language,
    status: c.status,
    enrollmentEnabled: c.enrollmentEnabled,
    thumbnailUrl: c.thumbnailUrl,
    originalPricePaise: c.originalPricePaise,
    sellingPricePaise: c.sellingPricePaise,
    discountPercent: c.discountPercent,
    currency: c.currency,
    totalDurationSeconds: c.totalDurationSeconds,
    stats: c.stats,
  }));
  return apiSuccess(publicItems);
}
