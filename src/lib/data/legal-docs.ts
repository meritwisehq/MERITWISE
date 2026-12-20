import {
  getAllPolicyRoutes,
  getPolicyCategory,
  getPublicPage,
} from "@/lib/content/public-pages";

export interface LegalDocument {
  slug: string;
  route: string;
  title: string;
  category: string;
  summary: string;
  sections: Array<{ anchor: string; heading: string; body: string }>;
}

/**
 * Single authoritative source for all 19 policy documents,
 * powered by the structured JSON content in src/lib/content/public-pages/.
 */
export const LEGAL_DOCUMENTS: readonly LegalDocument[] = getAllPolicyRoutes().reduce<LegalDocument[]>(
  (acc, route) => {
    const page = getPublicPage(route);
    if (!page) return acc;
    acc.push({
      slug: route.replace(/^\//, ""),
      route,
      title: page.title,
      category: getPolicyCategory(route) ?? "Core",
      summary: page.lead,
      sections: page.sections.map((s) => ({
        anchor: s.anchor,
        heading: s.heading,
        body: s.body,
      })),
    });
    return acc;
  },
  []
);

export function getLegalDocBySlug(slug: string): LegalDocument | null {
  return LEGAL_DOCUMENTS.find((d) => d.slug === slug) ?? null;
}
