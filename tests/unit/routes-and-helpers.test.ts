import { describe, expect, it } from "vitest";
import { HELP_ARTICLES } from "@/lib/data/help-content";
import { classifyScore } from "@/lib/domain/assessments";
import { buildR2AudioKey, validateAudioUploadIntent } from "@/lib/domain/media";

describe("Help centre deep links", () => {
  it("contains at least 36 unique articles with non-empty categorySlug and slug", () => {
    expect(HELP_ARTICLES.length).toBeGreaterThanOrEqual(36);
    const seen = new Set<string>();
    for (const a of HELP_ARTICLES) {
      expect(a.categorySlug.length).toBeGreaterThan(0);
      expect(a.slug.length).toBeGreaterThan(0);
      const key = `${a.categorySlug}/${a.slug}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });
});

describe("Assessment classification bands", () => {
  it("classifies scores accurately against default 70% threshold", () => {
    expect(classifyScore(68, 70)).toBe("Did Not Pass");
    expect(classifyScore(70, 70)).toBe("Pass");
    expect(classifyScore(72, 70)).toBe("Pass");
    expect(classifyScore(78, 70)).toBe("First Class");
    expect(classifyScore(88, 70)).toBe("Distinction");
    expect(classifyScore(96, 70)).toBe("Gold Distinction");
  });
});

describe("R2 audio upload intent helpers", () => {
  it("accepts valid mp3 metadata and generates canonical key", () => {
    const res = validateAudioUploadIntent({
      filename: "lesson-01.mp3",
      contentType: "audio/mpeg",
      byteSize: 1024 * 1024,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(buildR2AudioKey("SQL-Basics", 1, "Intro_01", res.ext)).toBe(
        "courses/sql-basics/v1/audio/intro01.mp3"
      );
    }
  });

  it("rejects unsupported mime types", () => {
    const res = validateAudioUploadIntent({
      filename: "slides.pptx",
      contentType: "application/vnd.ms-powerpoint",
      byteSize: 2048,
    });
    expect(res.ok).toBe(false);
  });
});
