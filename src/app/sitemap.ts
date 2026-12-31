import type { MetadataRoute } from "next";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { getCategories, getPublishedCourses } from "@/lib/data/catalogue-source";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal-docs";
import { HELP_ARTICLES } from "@/lib/data/help-content";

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
    "/schools",
    "/courses",
    "/instructors",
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
    "/copyright",
    "/resources",
    "/roadmaps",
    "/glossary",
    "/blog",
    "/tutorials",
    "/interview-preparation",
    "/career-guides",
    "/practice",
  ];

  const entries: MetadataRoute.Sitemap = [
    ...staticPaths.map((p) => ({
      url: `${PRODUCTION_ORIGIN}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1 : 0.7,
    })),
    ...HELP_ARTICLES.map((a) => ({
      url: `${PRODUCTION_ORIGIN}/help/${a.categorySlug}/${a.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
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
  ];

  return entries;
}
