import { PRODUCTION_ORIGIN } from "@/lib/constants";

export interface LinkedInCertificateInput {
  courseTitle: string;
  publicCode: string;
  verifyUrl?: string;
}

function resolveVerifyUrl({ publicCode, verifyUrl }: Pick<LinkedInCertificateInput, "publicCode" | "verifyUrl">) {
  return verifyUrl ?? `${PRODUCTION_ORIGIN}/verify/${encodeURIComponent(publicCode)}`;
}

/**
 * Builds the LinkedIn post composer URL pre-filled with a concise caption and
 * the canonical credential verification link. LinkedIn opens the composer and
 * waits for the learner to review, optionally attach the downloaded PDF, and click Post.
 */
export function buildLinkedInPostUrl(input: LinkedInCertificateInput): string {
  const verifyUrl = resolveVerifyUrl(input);
  const caption = [
    `I just completed ${input.courseTitle} on MERITWISE and earned my verified Certificate of Completion.`,
    "",
    `Credential ID: ${input.publicCode}`,
    `Verify credential: ${verifyUrl}`,
    "",
    "#MERITWISE #Certification #ContinuousLearning",
  ].join("\n");

  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(caption)}`;
}

/**
 * Builds the LinkedIn "Add to profile → Licenses & certifications" deep link.
 */
export function buildLinkedInLicenseUrl(input: LinkedInCertificateInput): string {
  const verifyUrl = resolveVerifyUrl(input);
  return `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    input.courseTitle
  )}&organizationName=${encodeURIComponent("MERITWISE")}&certId=${encodeURIComponent(
    input.publicCode
  )}&certUrl=${encodeURIComponent(verifyUrl)}`;
}
