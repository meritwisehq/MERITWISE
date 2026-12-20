import { getSupabaseConfig } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface LessonDTO {
  id: string;
  externalId: string;
  moduleId: string;
  moduleTitle: string;
  position: number;
  title: string;
  kind: "video" | "audio" | "reading";
  required: boolean;
  durationSeconds: number;
  youtubeVideoId: string | null;
  r2AudioKey: string | null;
  notesDriveFileId: string | null;
  slidesDriveFileId: string | null;
  topic: string;
  summary: string;
  transcript: string | null;
}

export interface ModuleDTO {
  id: string;
  position: number;
  title: string;
  lessons: LessonDTO[];
}

export interface CourseDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  categoryName: string;
  level: "beginner" | "intermediate" | "advanced";
  language: string;
  learningFeePaise: 0;
  certificationFeePaise: number;
  currency: "INR";
  assessment: {
    questions: number;
    passPercent: number;
    durationMinutes: number;
    cooldownMinutes: number;
  };
  outcomes: string[];
  prerequisites: string[];
  skills: string[];
  instructor: {
    slug: string;
    name: string;
    headline: string;
  };
  lastReviewedDate: string;
  coverImage?: string;
  modules: ModuleDTO[];
  totalDurationSeconds: number;
  lessonCount: number;
  /** Explicitly true only for local isolated development fixtures */
  isDevFixture: boolean;
}

export interface CategoryDTO {
  slug: string;
  name: string;
  description: string;
}

export const CATEGORIES: readonly CategoryDTO[] = [
  {
    slug: "web-development",
    name: "Web Development",
    description: "Accessible, resilient interfaces built on open web standards.",
  },
  {
    slug: "data-analytics",
    name: "Data & Analytics",
    description: "Structured querying, spreadsheet rigor, and transparent reporting.",
  },
  {
    slug: "product-design",
    name: "Product Design",
    description: "Typography, spatial hierarchy, and calm interaction systems.",
  },
  {
    slug: "career-foundations",
    name: "Career Foundations",
    description: "Clear technical writing, reasoning, and workplace readiness.",
  },
];

// Isolated development fixtures (explicitly labelled; never fabricated prod metrics).
// Derived directly from MERITWISE/examples/course.draft.json structure.
const DEV_FIXTURE_COURSES: CourseDTO[] = [
  {
    id: "fixture-web-01",
    slug: "accessible-web-interfaces",
    title: "Accessible Web Interfaces",
    subtitle:
      "Build keyboard-navigable, screen-reader friendly web products meeting WCAG 2.2 AA standards.",
    categorySlug: "web-development",
    categoryName: "Web Development",
    level: "beginner",
    language: "en-IN",
    learningFeePaise: 0,
    certificationFeePaise: 29900,
    currency: "INR",
    assessment: { questions: 25, passPercent: 70, durationMinutes: 30, cooldownMinutes: 30 },
    outcomes: [
      "Audit tab order, focus visibility, and semantic landmark structure.",
      "Design forms with clear programmatic labels and accessible error recovery.",
      "Apply WCAG 2.2 AA contrast and reduced-motion practices across themes.",
    ],
    prerequisites: ["Basic familiarity with HTML elements and CSS rules."],
    skills: ["Semantic HTML", "Keyboard Navigation", "ARIA Landmarks", "WCAG 2.2 AA"],
    instructor: {
      slug: "meritwise-curriculum",
      name: "MERITWISE Faculty",
      headline: "Course Author",
    },
    lastReviewedDate: "Reviewed 2026",
    coverImage: "/covers/accessible-web-interfaces.webp",
    isDevFixture: true,
    modules: [
      {
        id: "mod-web-1",
        position: 1,
        title: "Keyboard navigation",
        lessons: [
          {
            id: "web-01a",
            externalId: "web-01a",
            moduleId: "mod-web-1",
            moduleTitle: "Keyboard navigation",
            position: 1,
            title: "Focus order",
            kind: "reading",
            required: true,
            durationSeconds: 420,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "focus",
            summary:
              "Understand logical DOM tab order, why positive tabindex values break navigation, and how to test an entire flow using only Tab, Shift+Tab, Enter, Space, and Escape.",
            transcript:
              "When a user navigates with a keyboard, the browser steps through interactive controls in DOM order. Avoid overriding natural flow with positive tabindex attributes. Reserve tabindex='-1' strictly for programmatic focus restoration inside dialogs and skip links.",
          },
          {
            id: "web-01b",
            externalId: "web-01b",
            moduleId: "mod-web-1",
            moduleTitle: "Keyboard navigation",
            position: 2,
            title: "Review by ear",
            kind: "audio",
            required: false,
            durationSeconds: 300,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "focus",
            summary:
              "Optional audio briefing covering how screen readers announce landmarks, headings, and live updates.",
            transcript: null,
          },
        ],
      },
      {
        id: "mod-web-2",
        position: 2,
        title: "Forms & contrast",
        lessons: [
          {
            id: "web-02a",
            externalId: "web-02a",
            moduleId: "mod-web-2",
            moduleTitle: "Forms & contrast",
            position: 1,
            title: "Accessible labels and errors",
            kind: "reading",
            required: true,
            durationSeconds: 480,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "forms",
            summary:
              "Connect every input to a visible label, expose inline errors with aria-describedby, and avoid relying on color alone to convey validation states.",
            transcript: null,
          },
          {
            id: "web-02b",
            externalId: "web-02b",
            moduleId: "mod-web-2",
            moduleTitle: "Forms & contrast",
            position: 2,
            title: "Color contrast and motion safety",
            kind: "reading",
            required: true,
            durationSeconds: 360,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "contrast",
            summary:
              "Verify 4.5:1 contrast for body text across light, dark, and translucent surfaces, and honour prefers-reduced-motion and prefers-reduced-transparency.",
            transcript: null,
          },
        ],
      },
    ],
    totalDurationSeconds: 1560,
    lessonCount: 4,
  },
  {
    id: "fixture-sql-01",
    slug: "sql-for-data-analysis",
    title: "SQL for Data Analysis",
    subtitle:
      "Write reliable analytical queries, handle NULLs cleanly, and summarize business metrics with accuracy.",
    categorySlug: "data-analytics",
    categoryName: "Data & Analytics",
    level: "beginner",
    language: "en-IN",
    learningFeePaise: 0,
    certificationFeePaise: 39900,
    currency: "INR",
    assessment: { questions: 25, passPercent: 70, durationMinutes: 30, cooldownMinutes: 30 },
    outcomes: [
      "Filter, group, and aggregate relational tables without double-counting joins.",
      "Apply window functions for rolling averages and cohort retention.",
      "Audit metric denominators before sharing analytical reports.",
    ],
    prerequisites: ["Comfort reading tabular data in spreadsheets."],
    skills: ["SQL Joins", "Aggregations", "Window Functions", "Metric Hygiene"],
    instructor: {
      slug: "meritwise-curriculum",
      name: "MERITWISE Faculty",
      headline: "Course Author",
    },
    lastReviewedDate: "Reviewed 2026",
    coverImage: "/covers/sql-for-data-analysis.webp",
    isDevFixture: true,
    modules: [
      {
        id: "mod-sql-1",
        position: 1,
        title: "Core relational querying",
        lessons: [
          {
            id: "sql-01a",
            externalId: "sql-01a",
            moduleId: "mod-sql-1",
            moduleTitle: "Core relational querying",
            position: 1,
            title: "Filtering and three-valued NULL logic",
            kind: "reading",
            required: true,
            durationSeconds: 540,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "filtering",
            summary:
              "Why NULL represents unknown rather than zero, and how COALESCE and IS NULL prevent silent omissions in aggregations.",
            transcript: null,
          },
          {
            id: "sql-01b",
            externalId: "sql-01b",
            moduleId: "mod-sql-1",
            moduleTitle: "Core relational querying",
            position: 2,
            title: "Safe joins without fan-out inflation",
            kind: "reading",
            required: true,
            durationSeconds: 600,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "joins",
            summary:
              "Verify primary-key granularity before joining fact tables so revenue and order counts are never multiplied accidentally.",
            transcript: null,
          },
        ],
      },
    ],
    totalDurationSeconds: 1140,
    lessonCount: 2,
  },
  {
    id: "fixture-design-01",
    slug: "interface-typography-and-hierarchy",
    title: "Interface Typography & Hierarchy",
    subtitle:
      "Craft calm, legible digital products using fluid type scales, spacing rhythm, and optical contrast.",
    categorySlug: "product-design",
    categoryName: "Product Design",
    level: "intermediate",
    language: "en-IN",
    learningFeePaise: 0,
    certificationFeePaise: 29900,
    currency: "INR",
    assessment: { questions: 25, passPercent: 70, durationMinutes: 30, cooldownMinutes: 30 },
    outcomes: [
      "Build responsive fluid typographic scales with readable measure (65–72ch).",
      "Use tabular numerals and optical alignment inside dense dashboards.",
      "Apply restraint with translucent materials so reading surfaces stay calm.",
    ],
    prerequisites: ["Basic familiarity with digital layout tools or CSS."],
    skills: ["Type Scales", "Visual Hierarchy", "Spacing Systems", "Design Tokens"],
    instructor: {
      slug: "meritwise-curriculum",
      name: "MERITWISE Faculty",
      headline: "Course Author",
    },
    lastReviewedDate: "Reviewed 2026",
    coverImage: "/covers/interface-typography.webp",
    isDevFixture: true,
    modules: [
      {
        id: "mod-des-1",
        position: 1,
        title: "Foundations of clarity",
        lessons: [
          {
            id: "des-01a",
            externalId: "des-01a",
            moduleId: "mod-des-1",
            moduleTitle: "Foundations of clarity",
            position: 1,
            title: "Line length, leading, and scanning",
            kind: "reading",
            required: true,
            durationSeconds: 450,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: "typography",
            summary:
              "How 1.5–1.7 line height and restrained line length reduce eye strain across long lessons and legal documents.",
            transcript: null,
          },
        ],
      },
    ],
    totalDurationSeconds: 450,
    lessonCount: 1,
  },
];

const COVER_BY_SLUG: Record<string, string> = {
  "accessible-web-interfaces": "/covers/accessible-web-interfaces.webp",
  "sql-for-data-analysis": "/covers/sql-for-data-analysis.webp",
  "interface-typography-and-hierarchy": "/covers/interface-typography.webp",
};

export async function getPublishedCourses(): Promise<{
  courses: CourseDTO[];
  isLiveDatabase: boolean;
}> {
  if (getSupabaseConfig().isPublicConfigured) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from("courses")
          .select("id, slug, title, subtitle, level, language, status")
          .eq("status", "published")
          .order("featured_rank", { ascending: true, nullsFirst: false });

        if (data && data.length > 0) {
          // Return live records mapped cleanly when configured
          return {
            courses: data.map((row) => ({
              id: String(row.id),
              slug: String(row.slug),
              title: String(row.title),
              subtitle: String(row.subtitle ?? ""),
              categorySlug: "web-development",
              categoryName: "Published Course",
              level: (row.level as CourseDTO["level"]) ?? "beginner",
              language: String(row.language ?? "en-IN"),
              learningFeePaise: 0,
              certificationFeePaise: 29900,
              currency: "INR",
              assessment: { questions: 25, passPercent: 70, durationMinutes: 30, cooldownMinutes: 30 },
              outcomes: [],
              prerequisites: [],
              skills: [],
              instructor: { slug: "faculty", name: "MERITWISE Faculty", headline: "Instructor" },
              lastReviewedDate: "Published",
              coverImage: COVER_BY_SLUG[String(row.slug)],
              modules: [],
              totalDurationSeconds: 0,
              lessonCount: 0,
              isDevFixture: false,
            })),
            isLiveDatabase: true,
          };
        }
      }
    } catch {
      // Fall through safely to dev fixture notice when DB is unreachable
    }
  }
  return { courses: DEV_FIXTURE_COURSES, isLiveDatabase: false };
}

export async function getCourseBySlug(slug: string): Promise<CourseDTO | null> {
  const { courses } = await getPublishedCourses();
  return courses.find((c) => c.slug === slug) ?? null;
}

export function getFixtureCoursesSync(): readonly CourseDTO[] {
  return DEV_FIXTURE_COURSES;
}
