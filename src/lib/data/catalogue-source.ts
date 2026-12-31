import { extractYouTubeVideoId } from "@/lib/domain/media";
import { unstable_noStore as noStore } from "next/cache";
import { getSupabaseConfig } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface SchoolDTO {
  id: string;
  code: string;
  slug: string;
  name: string;
  displayCategory: string;
  description: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  schoolId: string | null;
  schoolName: string | null;
  active: boolean;
}

export interface CourseFaqItem {
  q: string;
  a: string;
}

export interface SubmoduleDTO {
  id: string;
  courseId: string;
  moduleId: string;
  position: number;
  title: string;
  description: string;
  durationSeconds: number;
  videoUrl: string | null;
  pdfUrl: string | null;
}

export interface ModuleQuizDTO {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  description: string;
  passingPercent: number | null;
  questionCount: number;
  durationMinutes: number | null;
  active: boolean;
}

export interface CourseResourceDTO {
  id: string;
  courseId: string;
  submoduleId: string | null;
  kind: "video" | "pdf_textbook" | "resource" | "syllabus";
  title: string;
  url: string | null;
  storageKey: string | null;
  durationSeconds: number;
  position: number;
  isPremium: boolean;
}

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
  stageId: string | null;
  position: number;
  title: string;
  description: string;
  lessons: LessonDTO[];
  submodules: SubmoduleDTO[];
  quizzes: ModuleQuizDTO[];
}

export interface CourseStageDTO {
  id: string;
  courseId: string;
  position: number;
  title: string;
  description: string;
}

export interface CourseStatsDTO {
  stagesCount: number;
  modulesCount: number;
  submodulesCount: number;
  videoLecturesCount: number;
  learningResourcesCount: number;
  quizzesCount: number;
  totalVideoDurationSeconds: number;
}

export type CourseStatus = "draft" | "published" | "coming_soon" | "archived";
export type CourseLevel = "beginner" | "intermediate" | "advanced" | "beginner_to_advanced";

export interface CourseDTO {
  id: string;
  courseCode: string | null;
  slug: string;
  schoolId: string | null;
  schoolCode: string | null;
  schoolName: string | null;
  categoryId: string | null;
  categorySlug: string;
  categoryName: string;
  title: string;
  subtitle: string;
  tagline: string | null;
  shortDescription: string | null;
  detailedOverview: string | null;
  level: CourseLevel;
  difficultyLabel: string;
  learningFormat: string;
  language: string;
  status: CourseStatus;
  publishedVersionId: string | null;
  displayOrder: number;
  enrollmentEnabled: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isNew: boolean;
  coverImage: string | null;
  thumbnailUrl: string | null;
  bannerUrl: string | null;
  promoVideoUrl: string | null;
  syllabusPdfUrl: string | null;
  originalPricePaise: number | null;
  sellingPricePaise: number | null;
  discountPercent: number | null;
  couponEligible: boolean;
  currency: "INR";
  accessValidity: string | null;
  /** Strictly mirrors sellingPricePaise — null means pricing has NOT been configured (never treated as free) */
  certificationFeePaise: number | null;
  certificateEligible: boolean;
  certificateTitle: string | null;
  certificateTemplate: string | null;
  minPassPercent: number | null;
  completionCriteria: string | null;
  assessment: {
    questions: number | null;
    passPercent: number | null;
    durationMinutes: number | null;
    cooldownMinutes: number | null;
  };
  learningObjectives: string[];
  outcomes: string[];
  skills: string[];
  prerequisites: string[];
  targetAudience: string[];
  careerOpportunities: string[];
  toolsTechnologies: string[];
  faqs: CourseFaqItem[];
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  structuredData: Record<string, unknown> | null;
  instructor: {
    name: string | null;
    headline: string | null;
    bio: string | null;
  };
  lastReviewedDate: string | null;
  stages: CourseStageDTO[];
  modules: ModuleDTO[];
  resources: CourseResourceDTO[];
  stats: CourseStatsDTO;
  totalDurationSeconds: number;
  lessonCount: number;
  createdAt: string;
  updatedAt: string;
}

const ZERO_STATS: CourseStatsDTO = {
  stagesCount: 0,
  modulesCount: 0,
  submodulesCount: 0,
  videoLecturesCount: 0,
  learningResourcesCount: 0,
  quizzesCount: 0,
  totalVideoDurationSeconds: 0,
};

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item ?? "").trim()).filter(Boolean);
}

function toFaqArray(value: unknown): CourseFaqItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const q = String(obj.q ?? obj.question ?? "").trim();
      const a = String(obj.a ?? obj.answer ?? "").trim();
      return q && a ? { q, a } : null;
    })
    .filter((x): x is CourseFaqItem => x !== null);
}

function mapCourseRow(
  row: Record<string, unknown>,
  schoolMap: Map<string, SchoolDTO>,
  categoryMap: Map<string, CategoryDTO>,
  statsMap: Map<string, CourseStatsDTO>
): CourseDTO {
  const id = String(row.id);
  const school = row.school_id ? schoolMap.get(String(row.school_id)) ?? null : null;
  const category = row.category_id ? categoryMap.get(String(row.category_id)) ?? null : null;
  const stats = statsMap.get(id) ?? ZERO_STATS;
  const sellingPricePaise =
    typeof row.selling_price_paise === "number" ? row.selling_price_paise : null;
  const originalPricePaise =
    typeof row.original_price_paise === "number" ? row.original_price_paise : null;
  const discountPercent =
    row.discount_percent !== null && row.discount_percent !== undefined
      ? Number(row.discount_percent)
      : null;
  const minPassPercent =
    row.min_pass_percent !== null && row.min_pass_percent !== undefined
      ? Number(row.min_pass_percent)
      : null;
  const thumbnailUrl = typeof row.thumbnail_url === "string" && row.thumbnail_url.trim()
    ? row.thumbnail_url.trim()
    : null;
  const totalDurationSeconds =
    stats.totalVideoDurationSeconds > 0
      ? stats.totalVideoDurationSeconds
      : typeof row.total_duration_seconds === "number"
        ? row.total_duration_seconds
        : 0;

  return {
    id,
    courseCode: typeof row.course_code === "string" ? row.course_code : null,
    slug: String(row.slug),
    schoolId: school?.id ?? (row.school_id ? String(row.school_id) : null),
    schoolCode: school?.code ?? null,
    schoolName: school?.name ?? null,
    categoryId: category?.id ?? (row.category_id ? String(row.category_id) : null),
    categorySlug: category?.slug ?? "",
    categoryName: category?.name ?? school?.displayCategory ?? "Uncategorized",
    title: String(row.title),
    subtitle: String(row.subtitle ?? row.tagline ?? ""),
    tagline: typeof row.tagline === "string" ? row.tagline : null,
    shortDescription: typeof row.short_description === "string" ? row.short_description : null,
    detailedOverview: typeof row.detailed_overview === "string" ? row.detailed_overview : null,
    level: (String(row.level ?? "beginner_to_advanced") as CourseLevel),
    difficultyLabel: String(row.difficulty_label ?? "Beginner to Advanced"),
    learningFormat: String(row.learning_format ?? "self_paced"),
    language: String(row.language ?? "English"),
    status: (String(row.status ?? "draft") as CourseStatus),
    publishedVersionId: typeof row.published_version_id === "string" ? row.published_version_id : null,
    displayOrder: Number(row.display_order ?? 0),
    enrollmentEnabled: Boolean(row.enrollment_enabled),
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isNew: Boolean(row.is_new),
    coverImage: thumbnailUrl,
    thumbnailUrl,
    bannerUrl: typeof row.banner_url === "string" && row.banner_url.trim() ? row.banner_url.trim() : null,
    promoVideoUrl: typeof row.promo_video_url === "string" && row.promo_video_url.trim() ? row.promo_video_url.trim() : null,
    syllabusPdfUrl: typeof row.syllabus_pdf_url === "string" && row.syllabus_pdf_url.trim() ? row.syllabus_pdf_url.trim() : null,
    originalPricePaise,
    sellingPricePaise,
    discountPercent,
    couponEligible: Boolean(row.coupon_eligible),
    currency: "INR",
    accessValidity: typeof row.access_validity === "string" ? row.access_validity : null,
    certificationFeePaise: sellingPricePaise,
    certificateEligible: Boolean(row.certificate_eligible),
    certificateTitle: typeof row.certificate_title === "string" ? row.certificate_title : null,
    certificateTemplate: typeof row.certificate_template === "string" ? row.certificate_template : null,
    minPassPercent,
    completionCriteria: typeof row.completion_criteria === "string" ? row.completion_criteria : null,
    assessment: {
      questions: null,
      passPercent: minPassPercent,
      durationMinutes: null,
      cooldownMinutes: null,
    },
    learningObjectives: toStringArray(row.learning_objectives),
    outcomes: toStringArray(row.learning_outcomes),
    skills: toStringArray(row.skills_covered),
    prerequisites: toStringArray(row.prerequisites),
    targetAudience: toStringArray(row.target_audience),
    careerOpportunities: toStringArray(row.career_opportunities),
    toolsTechnologies: toStringArray(row.tools_technologies),
    faqs: toFaqArray(row.faqs),
    metaTitle: typeof row.meta_title === "string" ? row.meta_title : null,
    metaDescription: typeof row.meta_description === "string" ? row.meta_description : null,
    ogTitle: typeof row.og_title === "string" ? row.og_title : null,
    ogDescription: typeof row.og_description === "string" ? row.og_description : null,
    ogImageUrl: typeof row.og_image_url === "string" ? row.og_image_url : null,
    structuredData:
      row.structured_data && typeof row.structured_data === "object"
        ? (row.structured_data as Record<string, unknown>)
        : null,
    instructor: {
      name: typeof row.instructor_name === "string" && row.instructor_name.trim() ? row.instructor_name.trim() : null,
      headline:
        typeof row.instructor_headline === "string" && row.instructor_headline.trim()
          ? row.instructor_headline.trim()
          : null,
      bio:
        typeof row.instructor_bio === "string" && row.instructor_bio.trim()
          ? row.instructor_bio.trim()
          : null,
    },
    lastReviewedDate:
      typeof row.last_reviewed_at === "string"
        ? new Date(row.last_reviewed_at).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
          })
        : null,
    stages: [],
    modules: [],
    resources: [],
    stats,
    totalDurationSeconds,
    lessonCount: stats.submodulesCount + stats.videoLecturesCount,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function mapSchoolRow(r: Record<string, unknown>): SchoolDTO {
  return {
    id: String(r.id),
    code: String(r.code),
    slug: String(r.slug),
    name: String(r.name),
    displayCategory: String(r.display_category ?? r.name),
    description: String(r.description ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
    active: Boolean(r.active ?? true),
    createdAt: String(r.created_at ?? ""),
    updatedAt: String(r.updated_at ?? ""),
  };
}

export async function getSchools(opts?: { includeInactive?: boolean }): Promise<SchoolDTO[]> {
  noStore();
  if (!getSupabaseConfig().isPublicConfigured) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  let q = supabase.from("schools").select("*").order("sort_order", { ascending: true }).order("name");
  if (!opts?.includeInactive) q = q.eq("active", true);
  const { data } = await q;
  return (data ?? []).map((r) => mapSchoolRow(r as Record<string, unknown>));
}

export async function getCategories(opts?: { includeInactive?: boolean }): Promise<CategoryDTO[]> {
  noStore();
  if (!getSupabaseConfig().isPublicConfigured) return [];
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const [catsRes, schools] = await Promise.all([
    (() => {
      let q = supabase.from("categories").select("*").order("sort_order", { ascending: true }).order("name");
      if (!opts?.includeInactive) q = q.eq("active", true);
      return q;
    })(),
    getSchools({ includeInactive: true }),
  ]);
  const schoolById = new Map(schools.map((s) => [s.id, s]));
  return (catsRes.data ?? []).map((r) => {
    const row = r as Record<string, unknown>;
    const school = row.school_id ? schoolById.get(String(row.school_id)) ?? null : null;
    return {
      id: String(row.id),
      slug: String(row.slug),
      name: String(row.name),
      description: String(row.description ?? ""),
      imageUrl: typeof row.image_url === "string" && row.image_url.trim() ? row.image_url.trim() : null,
      sortOrder: Number(row.sort_order ?? 0),
      schoolId: school?.id ?? null,
      schoolName: school?.name ?? null,
      active: Boolean(row.active ?? true),
    };
  });
}

async function fetchStatsMap(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>
): Promise<Map<string, CourseStatsDTO>> {
  const { data } = await supabase.from("course_curriculum_stats").select("*");
  const map = new Map<string, CourseStatsDTO>();
  for (const raw of data ?? []) {
    const r = raw as Record<string, unknown>;
    map.set(String(r.course_id), {
      stagesCount: Number(r.stages_count ?? 0),
      modulesCount: Number(r.modules_count ?? 0),
      submodulesCount: Number(r.submodules_count ?? 0),
      videoLecturesCount: Number(r.video_lectures_count ?? 0),
      learningResourcesCount: Number(r.learning_resources_count ?? 0),
      quizzesCount: Number(r.quizzes_count ?? 0),
      totalVideoDurationSeconds: Number(r.total_video_duration_seconds ?? 0),
    });
  }
  return map;
}

/**
 * Fetches publicly visible courses strictly from Supabase (status: published | coming_soon).
 * Zero hardcoded fallback courses.
 */
export async function getPublishedCourses(): Promise<{
  courses: CourseDTO[];
  isLiveDatabase: boolean;
}> {
  noStore();
  if (!getSupabaseConfig().isPublicConfigured) {
    return { courses: [], isLiveDatabase: false };
  }
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { courses: [], isLiveDatabase: false };

    const [coursesRes, schools, categories, statsMap] = await Promise.all([
      supabase
        .from("courses")
        .select("*")
        .in("status", ["published", "coming_soon"])
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      getSchools({ includeInactive: true }),
      getCategories({ includeInactive: true }),
      fetchStatsMap(supabase),
    ]);

    if (coursesRes.error) {
      return { courses: [], isLiveDatabase: false };
    }

    const schoolMap = new Map(schools.map((s) => [s.id, s]));
    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const courses = (coursesRes.data ?? []).map((row) =>
      mapCourseRow(row as Record<string, unknown>, schoolMap, categoryMap, statsMap)
    );
    return { courses, isLiveDatabase: true };
  } catch {
    return { courses: [], isLiveDatabase: false };
  }
}

/**
 * Fetches a single course and its full dynamic curriculum tree from Supabase.
 * Draft and archived courses are strictly invisible to non-staff via RLS.
 */
export async function getCourseBySlug(slug: string): Promise<CourseDTO | null> {
  noStore();
  if (!getSupabaseConfig().isPublicConfigured) return null;
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;

    const { data: row, error } = await supabase
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !row) return null;

    const courseId = String(row.id);
    const [schools, categories, statsMap, stagesRes, modulesRes, submodulesRes, quizzesRes, resourcesRes] =
      await Promise.all([
        getSchools({ includeInactive: true }),
        getCategories({ includeInactive: true }),
        fetchStatsMap(supabase),
        supabase
          .from("course_stages")
          .select("*")
          .eq("course_id", courseId)
          .order("position", { ascending: true }),
        supabase
          .from("modules")
          .select("*")
          .eq("course_id", courseId)
          .order("position", { ascending: true }),
        supabase
          .from("submodules")
          .select("*")
          .eq("course_id", courseId)
          .order("position", { ascending: true }),
        supabase.from("module_quizzes").select("*").eq("course_id", courseId),
        supabase
          .from("course_resources")
          .select("*")
          .eq("course_id", courseId)
          .order("position", { ascending: true }),
      ]);

    const schoolMap = new Map(schools.map((s) => [s.id, s]));
    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    const dto = mapCourseRow(row as Record<string, unknown>, schoolMap, categoryMap, statsMap);

    const stages: CourseStageDTO[] = (stagesRes.data ?? []).map((s) => ({
      id: String(s.id),
      courseId: String(s.course_id),
      position: Number(s.position),
      title: String(s.title),
      description: String(s.description ?? ""),
    }));

    const submodulesByModule = new Map<string, SubmoduleDTO[]>();
    for (const sm of submodulesRes.data ?? []) {
      const mId = String(sm.module_id);
      const list = submodulesByModule.get(mId) ?? [];
      list.push({
        id: String(sm.id),
        courseId: String(sm.course_id),
        moduleId: mId,
        position: Number(sm.position),
        title: String(sm.title),
        description: String(sm.description ?? ""),
        durationSeconds: Number(sm.duration_seconds ?? 0),
        videoUrl: typeof sm.video_url === "string" ? sm.video_url : null,
        pdfUrl: typeof sm.pdf_url === "string" ? sm.pdf_url : null,
      });
      submodulesByModule.set(mId, list);
    }

    const quizzesByModule = new Map<string, ModuleQuizDTO[]>();
    for (const q of quizzesRes.data ?? []) {
      const mId = String(q.module_id);
      const list = quizzesByModule.get(mId) ?? [];
      list.push({
        id: String(q.id),
        courseId: String(q.course_id),
        moduleId: mId,
        title: String(q.title),
        description: String(q.description ?? ""),
        passingPercent:
          q.passing_percent !== null && q.passing_percent !== undefined
            ? Number(q.passing_percent)
            : null,
        questionCount: Number(q.question_count ?? 0),
        durationMinutes:
          q.duration_minutes !== null && q.duration_minutes !== undefined
            ? Number(q.duration_minutes)
            : null,
        active: Boolean(q.active ?? true),
      });
      quizzesByModule.set(mId, list);
    }

    const modules: ModuleDTO[] = (modulesRes.data ?? []).map((m) => {
      const mId = String(m.id);
      const sms = submodulesByModule.get(mId) ?? [];
      const lessons: LessonDTO[] = sms.map((sm) => {
        const ytId = extractYouTubeVideoId(sm.videoUrl);
        return {
          id: sm.id,
          externalId: sm.id,
          moduleId: mId,
          moduleTitle: String(m.title),
          position: sm.position,
          title: sm.title,
          kind: ytId ? "video" : "reading",
          required: true,
          durationSeconds: sm.durationSeconds,
          youtubeVideoId: ytId,
          r2AudioKey: null,
          notesDriveFileId: sm.pdfUrl,
          slidesDriveFileId: null,
          topic: String(m.title),
          summary: sm.description,
          transcript: null,
        };
      });
      return {
        id: mId,
        stageId: m.stage_id ? String(m.stage_id) : null,
        position: Number(m.position),
        title: String(m.title),
        description: String(m.description ?? ""),
        lessons,
        submodules: sms,
        quizzes: quizzesByModule.get(mId) ?? [],
      };
    });

    dto.stages = stages;
    dto.modules = modules;

    // For anonymous/unpaid visitors (including signed-in learners without entitlement),
    // RLS blocks private submodules/resources tables. Load the safe public locked
    // outline projection (titles & counts ONLY — ZERO URLs/transcripts).
    if (modules.length === 0 || modules.every((m) => m.submodules.length === 0)) {
      const { data: outline } = await supabase.rpc("mw_get_public_course_outline", {
        p_course_slug: slug,
      });
      if (outline && typeof outline === "object") {
        const o = outline as {
          stages?: Array<{ id: string; position: number; title: string }>;
          modules?: Array<{
            id: string;
            stage_id: string | null;
            position: number;
            title: string;
            submodules?: Array<{ id: string; position: number; title: string; duration_seconds: number }>;
            quiz_count?: number;
          }>;
          stats?: {
            stages_count?: number;
            modules_count?: number;
            submodules_count?: number;
            video_lectures_count?: number;
            learning_resources_count?: number;
            quizzes_count?: number;
            total_video_duration_seconds?: number;
          };
        };
        dto.stages = (o.stages ?? []).map((s) => ({
          id: String(s.id),
          courseId,
          position: Number(s.position),
          title: String(s.title),
          description: "",
        }));
        dto.modules = (o.modules ?? []).map((m) => {
          const mId = String(m.id);
          const mTitle = String(m.title);
          const lockedSubmodules: SubmoduleDTO[] = (m.submodules ?? []).map((sm) => ({
            id: String(sm.id),
            courseId,
            moduleId: mId,
            position: Number(sm.position),
            title: String(sm.title),
            description: "",
            durationSeconds: Number(sm.duration_seconds ?? 0),
            videoUrl: null,
            pdfUrl: null,
          }));
          const lockedLessons: LessonDTO[] = lockedSubmodules.map((sm) => ({
            id: sm.id,
            externalId: sm.id,
            moduleId: mId,
            moduleTitle: mTitle,
            position: sm.position,
            title: sm.title,
            kind: "reading",
            required: true,
            durationSeconds: sm.durationSeconds,
            youtubeVideoId: null,
            r2AudioKey: null,
            notesDriveFileId: null,
            slidesDriveFileId: null,
            topic: mTitle,
            summary: "",
            transcript: null,
          }));
          return {
            id: mId,
            stageId: m.stage_id ? String(m.stage_id) : null,
            position: Number(m.position),
            title: mTitle,
            description: "",
            lessons: lockedLessons,
            submodules: lockedSubmodules,
            quizzes: [],
          };
        });
        if (o.stats) {
          dto.stats = {
            stagesCount: Number(o.stats.stages_count ?? 0),
            modulesCount: Number(o.stats.modules_count ?? 0),
            submodulesCount: Number(o.stats.submodules_count ?? 0),
            videoLecturesCount: Number(o.stats.video_lectures_count ?? 0),
            learningResourcesCount: Number(o.stats.learning_resources_count ?? 0),
            quizzesCount: Number(o.stats.quizzes_count ?? 0),
            totalVideoDurationSeconds: Number(o.stats.total_video_duration_seconds ?? 0),
          };
        }
      }
    }
    dto.resources = (resourcesRes.data ?? []).map((r) => ({
      id: String(r.id),
      courseId: String(r.course_id),
      submoduleId: r.submodule_id ? String(r.submodule_id) : null,
      kind: String(r.kind) as CourseResourceDTO["kind"],
      title: String(r.title),
      url: typeof r.url === "string" ? r.url : null,
      storageKey: typeof r.storage_key === "string" ? r.storage_key : null,
      durationSeconds: Number(r.duration_seconds ?? 0),
      position: Number(r.position ?? 1),
      isPremium: Boolean(r.is_premium ?? true),
    }));
    dto.lessonCount = dto.modules.reduce((acc, m) => acc + m.submodules.length, 0);

    return dto;
  } catch {
    return null;
  }
}

/**
 * Fetches ALL schools, categories, and courses (including drafts & archived)
 * strictly under verified staff RLS context.
 */
export async function getAdminCatalogue() {
  noStore();
  if (!getSupabaseConfig().isPublicConfigured) {
    return { schools: [] as SchoolDTO[], categories: [] as CategoryDTO[], courses: [] as CourseDTO[] };
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { schools: [] as SchoolDTO[], categories: [] as CategoryDTO[], courses: [] as CourseDTO[] };
  }
  const [schools, categories, coursesRes, statsMap] = await Promise.all([
    getSchools({ includeInactive: true }),
    getCategories({ includeInactive: true }),
    supabase
      .from("courses")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true }),
    fetchStatsMap(supabase),
  ]);
  const schoolMap = new Map(schools.map((s) => [s.id, s]));
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const courses = (coursesRes.data ?? []).map((row) =>
    mapCourseRow(row as Record<string, unknown>, schoolMap, categoryMap, statsMap)
  );
  return { schools, categories, courses };
}
