import pagesJson from "./public-pages/pages.en-IN.json";
import uiJson from "./public-pages/ui.en-IN.json";
import statesJson from "./public-pages/states.en-IN.json";
import policyIndexJson from "./public-pages/policy-index.json";
import brandFooterJson from "./public-pages/brand-footer.json";
import approvalRegisterJson from "./public-pages/approval-register.json";

export interface PublicPageSection {
  anchor: string;
  heading: string;
  body: string;
  category?: string;
}

export interface PublicPageAction {
  label: string;
  target: string;
}

export interface PublicPageEntry {
  path: string;
  title: string;
  lead: string;
  canonical: string;
  status: string;
  actions: PublicPageAction[];
  sections: PublicPageSection[];
}

export type PolicyGroupName = keyof typeof policyIndexJson;

export const BRAND_FOOTER = brandFooterJson;
export const POLICY_INDEX: Record<PolicyGroupName, string[]> = policyIndexJson;
export const UI_STATES = statesJson;
export const UI_DIRECTIONS: Record<string, string> = uiJson;

const PAGES_MAP = pagesJson as Record<string, PublicPageEntry>;

export function getPublicPage(route: string): PublicPageEntry | null {
  return PAGES_MAP[route] ?? null;
}

export function getAllPublicPages(): PublicPageEntry[] {
  return Object.values(PAGES_MAP);
}

export function getPolicyCategory(route: string): PolicyGroupName | null {
  for (const [group, routes] of Object.entries(POLICY_INDEX) as Array<[PolicyGroupName, string[]]>) {
    if (routes.includes(route)) return group;
  }
  return null;
}

export function getAllPolicyRoutes(): string[] {
  return Object.values(POLICY_INDEX).flat();
}

export function getPolicyDirectory() {
  return (Object.entries(POLICY_INDEX) as Array<[PolicyGroupName, string[]]>).map(
    ([group, routes]) => ({
      group,
      docs: routes
        .map((r) => PAGES_MAP[r])
        .filter((p): p is PublicPageEntry => Boolean(p))
        .map((p) => ({
          route: p.path,
          title: p.title,
          summary: p.lead,
          category: group,
          sectionCount: p.sections.length,
        })),
    })
  );
}

/**
 * CONFIDENTIAL — For authenticated staff/admin views ONLY.
 * Never pass this output to public pages, metadata, or client bundles of public routes.
 */
export function getConfidentialApprovalRegister() {
  return approvalRegisterJson;
}
