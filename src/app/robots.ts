import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/**
 * Public crawling allowed for Googlebot, Bingbot, and OAI-SearchBot.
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

  return {
    rules: [
      { userAgent: "Googlebot", allow: "/", disallow },
      { userAgent: "Bingbot", allow: "/", disallow },
      { userAgent: "OAI-SearchBot", allow: "/", disallow },
      { userAgent: "*", allow: "/", disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
