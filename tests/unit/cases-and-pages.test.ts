import { describe, expect, it } from "vitest";
import {
  computeGrievanceDeadlines,
  containsPaymentSecret,
  generateCaseAccessKey,
  verifyCaseAccessKey,
} from "@/lib/domain/cases";
import {
  getAllPolicyRoutes,
  getAllPublicPages,
  getPublicPage,
} from "@/lib/content/public-pages";

describe("Grievance deadlines, case security & public pages registry", () => {
  it("computes +48h acknowledgement and clamps IST month-end properly", () => {
    // 2027-01-31 12:00 IST == 2027-01-31 06:30 UTC
    const jan31 = new Date("2027-01-31T06:30:00.000Z");
    const res = computeGrievanceDeadlines(jan31);
    expect(new Date(res.ackDeadlineIso).getTime() - jan31.getTime()).toBe(48 * 3600 * 1000);
    // Non-leap Feb 2027 clamps to Feb 28 12:00 IST (06:30 UTC)
    expect(res.redressDeadlineIso).toBe("2027-02-28T06:30:00.000Z");

    // Leap year Feb 2028 clamps to Feb 29
    const jan31Leap = new Date("2028-01-31T06:30:00.000Z");
    expect(computeGrievanceDeadlines(jan31Leap).redressDeadlineIso).toBe("2028-02-29T06:30:00.000Z");
  });

  it("generates and verifies hashed private case access keys in constant time", () => {
    const key = generateCaseAccessKey();
    expect(key.raw.startsWith("MWK-")).toBe(true);
    expect(key.hash).not.toContain(key.raw);
    expect(verifyCaseAccessKey(key.raw, key.hash)).toBe(true);
    expect(verifyCaseAccessKey("MWK-wrong-key", key.hash)).toBe(false);
  });

  it("detects accidental payment secrets without blocking safe order refs", () => {
    expect(containsPaymentSecret("Card 4100 2800 0000 1007")).toBe(true);
    expect(containsPaymentSecret("my cvv 123")).toBe(true);
    expect(containsPaymentSecret("otp: 482910")).toBe(true);
    expect(containsPaymentSecret("Order MWO-UEGgUdYnGJbnaP failed")).toBe(false);
  });

  it("exposes all 33 routes, 19 policies, and 42 FAQ answers", () => {
    expect(getAllPublicPages().length).toBe(33);
    expect(new Set(getAllPolicyRoutes()).size).toBe(19);
    expect(getPublicPage("/faq")?.sections.length).toBe(42);
  });
});
