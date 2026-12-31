import type { MetadataRoute } from "next";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { getCategories, getPublishedCourses } from "@/lib/data/catalogue-source";

export const dynamic = "force-dynamic";

/**
 * Dynamic sitemap.xml containing ONLY canonical core pages (8 consolidated
 * informational routes) + active categories + published courses.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ courses }, categories] = await Promise.all([
    getPublishedCourses(),
    getCategories(),
  ]);

  const activeCategorySlugs = new Set(courses.map((c) => c.categorySlug));

  const corePaths = [
    "/",
    "/courses",
    "/schools",
    "/instructors",
    "/for-employers",
    "/updates",
    "/about",
    "/how-it-works",
    "/certification",
    "/verify",
    "/help",
    "/terms",
    "/privacy",
    "/refund-policy",
    "/copyright",
    "/blog",
    "/tutorials",
    "/interview-preparation",
    "/career-guides",
    "/practice",
  ];

  return [
    ...corePaths.map((p) => ({
      url: `${PRODUCTION_ORIGIN}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1 : p === "/courses" ? 0.9 : 0.7,
    })),
    ...categories
      .filter((c) => activeCategorySlugs.has(c.slug))
      .map((c) => ({
        url: `${PRODUCTION_ORIGIN}/courses/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ...courses
      .filter((c) => c.status === "published")
      .map((c) => ({
        url: `${PRODUCTION_ORIGIN}/course/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
  ];
}
