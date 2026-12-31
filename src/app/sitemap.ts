import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { getCategories, getPublishedCourses } from "@/lib/data/catalogue-source";
import { BLOG_POSTS } from "@/lib/data/blog-posts";

export const dynamic = "force-dynamic";

/**
 * Dynamic sitemap.xml containing canonical core pages + active categories + published courses + journal posts.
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
    "/faq",
    "/contact",
    "/report-fraud",
    "/grievance",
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
      url: `${SITE_URL}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1 : p === "/courses" ? 0.9 : 0.7,
    })),
    ...categories
      .filter((c) => activeCategorySlugs.has(c.slug))
      .map((c) => ({
        url: `${SITE_URL}/courses/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ...courses
      .filter((c) => c.status === "published")
      .map((c) => ({
        url: `${SITE_URL}/course/${c.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ...BLOG_POSTS.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
