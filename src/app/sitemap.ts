import type { MetadataRoute } from "next";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal-docs";

/**
 * Dynamic sitemap.xml strictly excluding private, checkout, admin, and individual /verify/[code] pages.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { courses } = await getPublishedCourses();
  const staticPaths = [
    "/",
    "/courses",
    "/how-it-works",
    "/pricing",
    "/certification",
    "/sample-certificate",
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
    ...CATEGORIES.map((c) => ({
      url: `${PRODUCTION_ORIGIN}/courses/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...courses.map((c) => ({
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
