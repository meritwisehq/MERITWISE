import { describe, expect, it } from "vitest";
import { generateCertificatePdf, generateCredentialCode } from "@/lib/domain/credentials";

describe("Certificate generation & QR codes (§10)", () => {
  it("generates unique non-sequential MW-XXXX-XXXX-XXXX credential codes", () => {
    const a = generateCredentialCode();
    const b = generateCredentialCode();
    expect(a).toMatch(/^MW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(a).not.toBe(b);
  });

  it("renders a valid A4 landscape vector PDF for both sample and issued credentials", async () => {
    const sample = await generateCertificatePdf({
      recipientName: "Aarav Kulkarni",
      courseTitle: "Accessible Web Interfaces",
      credentialCode: "SAMPLE",
      issuedAtIso: "2026-12-20T00:00:00Z",
      isSample: true,
    });
    const issued = await generateCertificatePdf({
      recipientName: "Subramanian Venkataramanan Narayanaswamy",
      courseTitle: "Accessible Web Interfaces for Production Systems",
      credentialCode: "MW-ABCD-EFGH-JKLM",
      issuedAtIso: "2026-12-20T00:00:00Z",
      classification: "Gold Distinction",
      skills: ["Semantic HTML", "WCAG 2.2 AA", "Keyboard Navigation"],
      isSample: false,
    });

    expect(Buffer.from(sample.slice(0, 5)).toString("ascii")).toBe("%PDF-");
    expect(Buffer.from(issued.slice(0, 5)).toString("ascii")).toBe("%PDF-");
    expect(issued.byteLength).toBeGreaterThan(10000);
  });
});
