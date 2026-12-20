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
  QR_GOLD_ACCENT,
  QR_LOGO_MAX_WIDTH_RATIO,
  QR_QUIET_ZONE_MODULES,
  buildCanonicalVerifyUrl,
  buildQrVectorData,
} from "@/lib/domain/qr";

describe("Certificate generation & custom-branded vector QR codes", () => {
  it("generates unique non-sequential MW-XXXX-XXXX-XXXX credential codes", () => {
    const a = generateCredentialCode();
    const b = generateCredentialCode();
    expect(a).toMatch(/^MW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(a).not.toBe(b);
  });

  it("encodes canonical URL with EC-H, 4-module quiet zone, <=15% logo & passes jsQR decode validation", () => {
    const code = "MW-ABCD-EFGH-JKLM";
    const url = buildCanonicalVerifyUrl(code);
    expect(url).toBe("https://meritwise.in/verify/MW-ABCD-EFGH-JKLM");
    expect(url).not.toContain("@");

    const qr = buildQrVectorData(code);
    expect(QR_ERROR_CORRECTION).toBe("H");
    expect(QR_QUIET_ZONE_MODULES).toBeGreaterThanOrEqual(4);
    expect(QR_LOGO_MAX_WIDTH_RATIO).toBeLessThanOrEqual(0.15);
    expect(qr.mode).toBe("branded");
    expect(qr.validated).toBe(true);
    expect(qr.decodedText).toBe(url);
    expect(qr.totalModules).toBe(qr.moduleCount + 8);
    expect(qr.logoBox).not.toBeNull();
    expect(qr.logoBox!.logoW / qr.moduleCount).toBeLessThanOrEqual(0.15);
    expect(qr.svgMarkup).toContain(QR_GOLD_ACCENT);
    expect(qr.svgMarkup).toContain("<path");
  });

  it("supports validated conventional high-contrast EC-H fallback", () => {
    const code = "MW-WXYZ-2345-6789";
    const fb = buildQrVectorData(code, { forceFallback: true });
    expect(fb.mode).toBe("fallback_conventional");
    expect(fb.validated).toBe(true);
    expect(fb.decodedText).toBe(`https://meritwise.in/verify/${code}`);
    expect(fb.logoBox).toBeNull();
  });

  it("prints vector QR at exact 30x30 mm on A4 landscape", () => {
    const mm = (QR_PRINTED_SIZE_PT * 25.4) / 72;
    expect(mm).toBeCloseTo(30, 1);
    expect(A4_WIDTH).toBeCloseTo(841.89, 1);
    expect(A4_HEIGHT).toBeCloseTo(595.28, 1);
  });

  it("validates branded QR across 10 random credential codes without failing", () => {
    for (let i = 0; i < 10; i++) {
      const code = generateCredentialCode();
      const qr = buildQrVectorData(code);
      expect(qr.validated).toBe(true);
      expect(qr.decodedText).toBe(`https://meritwise.in/verify/${code}`);
    }
  });

  it("renders valid A4 landscape vector PDFs with branded QR, long names & multilingual sanitization", async () => {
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
    expect(issued.byteLength).toBeGreaterThan(25000);
  });
});
