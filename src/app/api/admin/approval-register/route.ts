import { apiError, apiSuccess } from "@/lib/errors";
import { requireStaffSession } from "@/lib/auth/admin-guard";
import {
  getAllPublicPages,
  getConfidentialApprovalRegister,
  getAllPolicyRoutes,
} from "@/lib/content/public-pages";

/**
 * Staff-only confidential approval register & 33-page CMS inventory.
 * Never exposed to anonymous or student callers.
 */
export async function GET() {
  try {
    await requireStaffSession();
    const register = getConfidentialApprovalRegister();
    const policySet = new Set(getAllPolicyRoutes());
    const pages = getAllPublicPages().map((p) => ({
      path: p.path,
      title: p.title,
      isPolicy: policySet.has(p.path),
      reviewStatus: p.status,
      sectionsCount: p.sections.length,
    }));

    return apiSuccess({ register, pages });
  } catch (err) {
    return apiError(err);
  }
}
