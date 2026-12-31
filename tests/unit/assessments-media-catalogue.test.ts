import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildAttemptSnapshot, gradeAttempt, type PrivateQuestion } from "@/lib/domain/assessments";
import { buildYouTubeEmbedUrl, extractYouTubeVideoId, parseDrivePdfUrl, parseYouTubeUrl, resolveLessonPdf } from "@/lib/domain/media";
import {
  exportRowsToSafeCsv,
  validateCourseDraft,
  validateCourseForPublish,
  validateQuestionBank,
} from "@/lib/domain/catalogue";
import { formatINR, getIndianFiscalYear } from "@/lib/format";
import { safeLocalPath } from "@/lib/utils";

describe("Assessments, keys isolation & grading (§10)", () => {
  const bank: PrivateQuestion[] = Array.from({ length: 25 }, (_, i) => ({
    id: `q-${i + 1}`,
    topic: i % 2 === 0 ? "focus" : "forms",
    difficulty: "beginner",
    lessonId: `l-${i + 1}`,
    prompt: `Question ${i + 1} prompt text?`,
    choices: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
      { id: "c", text: "C" },
      { id: "d", text: "D" },
    ],
    correctId: "b",
    explanation: "Secret explanation",
    approved: true,
  }));

  it("strips correctId and explanation completely from client snapshot", () => {
    const res = buildAttemptSnapshot(bank, 25);
    expect(res.ok).toBe(true);
    if (res.ok) {
      const json = JSON.stringify(res.snapshot);
      expect(json).not.toContain("correctId");
      expect(json).not.toContain("explanation");
      expect(json).not.toContain("Secret explanation");
    }
  });

  it("grades 17/25 as FAIL and 18/25 as PASS at 70% threshold", () => {
    const answersFail: Record<string, string> = {};
    const answersPass: Record<string, string> = {};
    bank.forEach((q, idx) => {
      answersFail[q.id] = idx < 17 ? "b" : "a";
      answersPass[q.id] = idx < 18 ? "b" : "a";
    });
    const failRes = gradeAttempt({ questions: bank, answers: answersFail, passPercent: 70 });
    expect(failRes.passed).toBe(false);
    expect(failRes.classification).toBe("Did Not Pass");

    const passRes = gradeAttempt({ questions: bank, answers: answersPass, passPercent: 70 });
    expect(passRes.passed).toBe(true);
    expect(passRes.classification).toBe("Pass");
  });
});

describe("Media adapters & supplied JSON fixtures (§07, §12)", () => {
  it("validates YouTube URLs and blocks non-allowlisted hosts", () => {
    const ok = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.data.embedUrl).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ");
    const bad = parseYouTubeUrl("https://evil.example.com/watch?v=dQw4w9WgXcQ");
    expect(bad.ok).toBe(false);
  });

  it("extracts 11-char YouTube IDs across all Unlisted URL formats and builds nocookie embeds", () => {
    expect(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtube.com/live/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("javascript:alert(1)")).toBeNull();
    expect(extractYouTubeVideoId("https://evil.example.com/dQw4w9WgXcQ")).toBeNull();
    expect(buildYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&enablejsapi=1"
    );
  });

  it("resolves Drive IDs, full Drive URLs, and direct HTTPS PDFs safely", () => {
    const bare = resolveLessonPdf("1AbCdEfGhIjKlMnOpQrStUv");
    expect(bare?.previewUrl).toBe("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/preview");
    const full = resolveLessonPdf("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?resourcekey=0-xyz1234");
    expect(full?.previewUrl).toContain("resourcekey=0-xyz1234");
    const https = resolveLessonPdf("https://isftyoqqweuyfwlfbges.supabase.co/storage/v1/object/public/docs/lesson1.pdf");
    expect(https?.source).toBe("https");
    expect(resolveLessonPdf("http://example.com/insecure.pdf")).toBeNull();
    expect(resolveLessonPdf("javascript:alert(1)")).toBeNull();
    expect(resolveLessonPdf("https://example.com/deck.pptx")).toBeNull();
  });

  it("rejects raw PPT/PPTX links and Google Slides, accepts Drive PDF with resourcekey", () => {
    const pptx = parseDrivePdfUrl("https://drive.google.com/file/d/abc123456789/deck.pptx", "slides");
    expect(pptx.ok).toBe(false);
    const gslides = parseDrivePdfUrl("https://docs.google.com/presentation/d/abc123456789/edit", "slides");
    expect(gslides.ok).toBe(false);
    const pdf = parseDrivePdfUrl(
      "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?resourcekey=0-xyz1234",
      "notes"
    );
    expect(pdf.ok).toBe(true);
    if (pdf.ok) expect(pdf.data.previewUrl).toContain("resourcekey=0-xyz1234");
  });

  it("passes draft validation and fails publish validation on supplied MERITWISE/examples/course.draft.json", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "MERITWISE/examples/course.draft.json"), "utf8")
    );
    expect(validateCourseDraft(raw).ok).toBe(true);
    const pub = validateCourseForPublish(raw);
    expect(pub.ok).toBe(false);
    if (!pub.ok) {
      expect(pub.issues.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("validates supplied MERITWISE/examples/questions.private.json", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "MERITWISE/examples/questions.private.json"), "utf8")
    );
    const res = validateQuestionBank(raw);
    expect(res.ok).toBe(true);
  });

  it("neutralizes spreadsheet formula injection in CSV exports", () => {
    const csv = exportRowsToSafeCsv(["Name", "Formula"], [["=CMD|' /C calc'!A0", "+1+1"]]);
    expect(csv).toContain("'=CMD");
    expect(csv).toContain("'+1+1");
  });
});

describe("Locale formatting & security helpers (§02, §05)", () => {
  it("formats INR with Indian grouping and April–March fiscal years", () => {
    expect(formatINR(12990000)).toBe("₹1,29,900");
    expect(getIndianFiscalYear("2026-03-31T10:00:00Z")).toBe("FY 2025-26");
    expect(getIndianFiscalYear("2026-04-01T10:00:00Z")).toBe("FY 2026-27");
  });

  it("blocks open-redirect URLs in login return path", () => {
    expect(safeLocalPath("/dashboard")).toBe("/dashboard");
    expect(safeLocalPath("https://evil.example/phish")).toBe("/dashboard");
    expect(safeLocalPath("//evil.example")).toBe("/dashboard");
  });
});
