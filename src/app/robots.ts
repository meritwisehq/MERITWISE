import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/**
 * Public crawling allowed for search and AI answer/discovery engines.
 * Excludes private learner workspaces, admin, checkout, exams, APIs, and individual /verify/[code] results.
 */
export default function robots(): MetadataRoute.Robots {
  const disallow = [
    "/dashboard",
    "/my-learning",
    "/history",
    "/saved",
    "/notes",
    "/assessments",
    "/certificates",
    "/purchases",
    "/notifications",
    "/profile",
    "/settings",
    "/support",
    "/checkout",
    "/payments",
    "/attempt",
    "/results",
    "/admin",
    "/api/",
    "/verify/",
  ];

  const allowBots = [
    "Googlebot",
    "Bingbot",
    "OAI-SearchBot",
    "GPTBot",
    "PerplexityBot",
    "ClaudeBot",
    "Google-Extended",
    "Applebot-Extended",
    "*",
  ];

  return {
    rules: allowBots.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow,
    })),
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
