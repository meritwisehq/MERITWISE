import type { MetadataRoute } from "next";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { getCategories, getPublishedCourses } from "@/lib/data/catalogue-source";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal-docs";
import { BLOG_POSTS } from "@/lib/data/blog-posts";

export const dynamic = "force-dynamic";

/**
 * Dynamic sitemap.xml strictly reflecting live published categories & courses in Supabase.
 * Draft, archived, private, checkout, and admin pages are strictly excluded.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ courses }, categories] = await Promise.all([
    getPublishedCourses(),
    getCategories(),
  ]);
  const staticPaths = [
    "/",
    "/courses",
    "/blog",
    "/how-it-works",
    "/pricing",
    "/certification",
    "/verify",
    "/about",
    "/trust",
    "/security",
    "/report-fraud",
    "/contact",
    "/help",
    "/faq",
    "/status",
    "/legal",
    "/resources",
    "/roadmaps",
    "/glossary",
  ];

  const entries: MetadataRoute.Sitemap = [
    ...staticPaths.map((p) => ({
      url: `${PRODUCTION_ORIGIN}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1 : 0.7,
    })),
    ...categories.map((c) => ({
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
    ...LEGAL_DOCUMENTS.map((d) => ({
      url: `${PRODUCTION_ORIGIN}/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...BLOG_POSTS.map((p) => ({
      url: `${PRODUCTION_ORIGIN}/blog/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return entries;
}
