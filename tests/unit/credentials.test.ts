import { describe, expect, it } from "vitest";
import {
  A4_HEIGHT,
  A4_WIDTH,
  QR_PRINTED_SIZE_PT,
  generateCertificatePdf,
  generateCredentialCode,
} from "@/lib/domain/credentials";
import {
  QR_ERROR_CORRECTION,
  QR_QUIET_ZONE_MODULES,
  buildCanonicalVerifyUrl,
  buildQrVectorData,
} from "@/lib/domain/qr";

describe("Certificate generation & vector QR codes", () => {
  it("generates unique non-sequential MW-XXXX-XXXX-XXXX credential codes", () => {
    const a = generateCredentialCode();
    const b = generateCredentialCode();
    expect(a).toMatch(/^MW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(a).not.toBe(b);
  });

  it("encodes strictly canonical verification URL with error correction Q and 4-module quiet zone", () => {
    const url = buildCanonicalVerifyUrl("mw-abcd-efgh-jklm");
    expect(url).toBe("https://meritwise.in/verify/MW-ABCD-EFGH-JKLM");
    expect(url).not.toContain("@");

    const qr = buildQrVectorData("MW-ABCD-EFGH-JKLM");
    expect(QR_ERROR_CORRECTION).toBe("Q");
    expect(QR_QUIET_ZONE_MODULES).toBeGreaterThanOrEqual(4);
    expect(qr.url).toBe("https://meritwise.in/verify/MW-ABCD-EFGH-JKLM");
    expect(qr.totalModules).toBe(qr.moduleCount + 8);
    expect(qr.svgPath.length).toBeGreaterThan(200);
  });

  it("prints vector QR within 25-30 mm on A4 landscape", () => {
    const mm = (QR_PRINTED_SIZE_PT * 25.4) / 72;
    expect(mm).toBeGreaterThanOrEqual(25);
    expect(mm).toBeLessThanOrEqual(30);
    expect(A4_WIDTH).toBeCloseTo(841.89, 1);
    expect(A4_HEIGHT).toBeCloseTo(595.28, 1);
  });

  it("renders valid A4 landscape vector PDFs including long names & multilingual sanitization", async () => {
    const sample = await generateCertificatePdf({
      recipientName: "Aarav Kulkarni",
      courseTitle: "Accessible Web Interfaces",
      credentialCode: "SAMPLE",
      issuedAtIso: "2026-12-20T00:00:00Z",
      isSample: true,
    });
    const issued = await generateCertificatePdf({
      recipientName: "Subramanian Venkataramanan Narayanaswamy",
      courseTitle: "Full-Stack Web Development & Distributed Systems Architecture",
      credentialCode: "MW-ABCD-EFGH-JKLM",
      issuedAtIso: "2026-12-20T00:00:00Z",
      classification: "Gold Distinction",
      skills: ["Semantic HTML", "WCAG 2.2 AA", "Keyboard Navigation"],
      isSample: false,
    });
    const multilingual = await generateCertificatePdf({
      recipientName: "Ananya Mehta (अनन्या)",
      courseTitle: "Business Communication & Professional Skills",
      credentialCode: "MW-WXYZ-2345-6789",
      issuedAtIso: "2026-12-20T00:00:00Z",
      isSample: false,
    });

    expect(Buffer.from(sample.slice(0, 5)).toString("ascii")).toBe("%PDF-");
    expect(Buffer.from(issued.slice(0, 5)).toString("ascii")).toBe("%PDF-");
    expect(Buffer.from(multilingual.slice(0, 5)).toString("ascii")).toBe("%PDF-");
    expect(issued.byteLength).toBeGreaterThan(15000);
  });
});
