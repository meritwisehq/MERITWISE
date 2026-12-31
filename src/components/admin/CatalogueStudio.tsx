"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Copy,
  Archive,
  RotateCcw,
  ExternalLink,
  GripVertical,
  Upload,
  Check,
  X,
  Trash2,
  Building2,
  Layers,
  BookOpen,
  Image as ImageIcon,
  Pencil,
} from "lucide-react";
import type {
  CategoryDTO,
  CourseDTO,
  CourseStatus,
  SchoolDTO,
} from "@/lib/data/catalogue-source";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CatalogueStudioProps {
  initialSchools: SchoolDTO[];
  initialCategories: CategoryDTO[];
  initialCourses: CourseDTO[];
}

type StudioTab = "courses" | "schools" | "categories";
type EditorTab = "basic" | "academic" | "commercial" | "certification" | "curriculum" | "seo";

const STATUS_LABEL: Record<CourseStatus, string> = {
  draft: "Draft",
  published: "Published",
  coming_soon: "Coming Soon",
  archived: "Archived",
};

const STATUS_STYLE: Record<CourseStatus, string> = {
  draft: "bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]",
  published: "bg-[var(--mw-success-bg)] text-[var(--mw-success)]",
  coming_soon: "bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]",
  archived: "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]",
};

function formatPriceState(paise: number | null): string {
  if (paise === null || paise === undefined) return "Not configured";
  if (paise === 0) return "₹0";
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

export function CatalogueStudio({
  initialSchools,
  initialCategories,
  initialCourses,
}: CatalogueStudioProps) {
  const [tab, setTab] = useState<StudioTab>("courses");
  const [schools, setSchools] = useState<SchoolDTO[]>(initialSchools);
  const [categories, setCategories] = useState<CategoryDTO[]>(initialCategories);
  const [courses, setCourses] = useState<CourseDTO[]>(initialCourses);

  const [query, setQuery] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Course editor modal / drawer state
  const [editingCourse, setEditingCourse] = useState<CourseDTO | null>(null);
  const [isNewCourse, setIsNewCourse] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>("basic");
  const [draft, setDraft] = useState<Record<string, unknown>>({});

  // Curriculum live state inside editor
  const [currData, setCurrData] = useState<{
    stages: Array<{ id: string; position: number; title: string; description: string }>;
    modules: Array<{ id: string; stage_id: string | null; position: number; title: string; description: string }>;
    submodules: Array<{ id: string; module_id: string; position: number; title: string; duration_seconds: number; video_url: string | null; pdf_url: string | null }>;
    quizzes: Array<{ id: string; module_id: string; title: string; question_count: number; passing_percent: number | null }>;
  } | null>(null);
  const [newStageTitle, setNewStageTitle] = useState("");
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleStageId, setNewModuleStageId] = useState("");
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubModuleId, setNewSubModuleId] = useState("");
  const [newSubVideoUrl, setNewSubVideoUrl] = useState("");
  const [newSubPdfUrl, setNewSubPdfUrl] = useState("");
  const [newSubDuration, setNewSubDuration] = useState("");
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editSubDraft, setEditSubDraft] = useState({
    title: "",
    video_url: "",
    pdf_url: "",
    duration_seconds: "",
  });
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editStageTitle, setEditStageTitle] = useState("");
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editModuleDraft, setEditModuleDraft] = useState({ title: "", stage_id: "" });
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [editQuizTitle, setEditQuizTitle] = useState("");
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizModuleId, setNewQuizModuleId] = useState("");

  // School & Category forms
  const [schoolForm, setSchoolForm] = useState({ code: "", slug: "", name: "", display_category: "", description: "" });
  const [catForm, setCatForm] = useState({ slug: "", name: "", description: "", school_id: "", image_url: "" });
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatDraft, setEditCatDraft] = useState({ slug: "", name: "", description: "", school_id: "", image_url: "" });
  const [catUploading, setCatUploading] = useState<"create" | "edit" | null>(null);

  const showMsg = (kind: "ok" | "err", text: string) => {
    setFeedback({ kind, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const refreshCatalogue = async () => {
    window.location.reload();
  };

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (schoolFilter !== "all" && c.schoolId !== schoolFilter) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (q) {
        const hay = `${c.courseCode ?? ""} ${c.title} ${c.slug} ${c.schoolName ?? ""} ${c.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, query, schoolFilter, statusFilter]);

  const openEditor = async (course: CourseDTO) => {
    setIsNewCourse(false);
    setEditingCourse(course);
    setEditorTab("basic");
    setDraft({
      course_code: course.courseCode ?? "",
      title: course.title,
      slug: course.slug,
      school_id: course.schoolId ?? "",
      category_id: course.categoryId ?? "",
      tagline: course.tagline ?? "",
      short_description: course.shortDescription ?? "",
      detailed_overview: course.detailedOverview ?? "",
      difficulty_label: course.difficultyLabel,
      language: course.language,
      learning_format: course.learningFormat,
      level: course.level,
      thumbnail_url: course.thumbnailUrl ?? "",
      banner_url: course.bannerUrl ?? "",
      promo_video_url: course.promoVideoUrl ?? "",
      syllabus_pdf_url: course.syllabusPdfUrl ?? "",
      instructor_name: course.instructor.name ?? "",
      instructor_headline: course.instructor.headline ?? "",
      instructor_bio: course.instructor.bio ?? "",
      display_order: course.displayOrder,
      original_price_rupees: course.originalPricePaise !== null ? String(course.originalPricePaise / 100) : "",
      selling_price_rupees: course.sellingPricePaise !== null ? String(course.sellingPricePaise / 100) : "",
      discount_percent: course.discountPercent !== null ? String(course.discountPercent) : "",
      coupon_eligible: course.couponEligible,
      access_validity: course.accessValidity ?? "",
      certificate_eligible: course.certificateEligible,
      certificate_title: course.certificateTitle ?? "",
      certificate_template: course.certificateTemplate ?? "",
      min_pass_percent: course.minPassPercent !== null ? String(course.minPassPercent) : "",
      completion_criteria: course.completionCriteria ?? "",
      learning_outcomes_text: course.outcomes.join("\n"),
      skills_covered_text: course.skills.join(", "),
      prerequisites_text: course.prerequisites.join("\n"),
      target_audience_text: course.targetAudience.join("\n"),
      career_opportunities_text: course.careerOpportunities.join("\n"),
      tools_technologies_text: course.toolsTechnologies.join(", "),
      meta_title: course.metaTitle ?? "",
      meta_description: course.metaDescription ?? "",
      og_title: course.ogTitle ?? "",
      og_description: course.ogDescription ?? "",
      status: course.status,
      enrollment_enabled: course.enrollmentEnabled,
      is_featured: course.isFeatured,
      is_bestseller: course.isBestseller,
      is_new: course.isNew,
    });

    const res = await fetch(`/api/admin/courses/${course.id}/curriculum`);
    const json = await res.json();
    if (json.ok) {
      setCurrData(json.data);
    }
  };

  const openNewCourse = () => {
    setIsNewCourse(true);
    setEditingCourse({
      id: "new",
    } as CourseDTO);
    setEditorTab("basic");
    setCurrData({ stages: [], modules: [], submodules: [], quizzes: [] });
    setDraft({
      course_code: "",
      title: "",
      slug: "",
      school_id: schools[0]?.id ?? "",
      category_id: categories[0]?.id ?? "",
      tagline: "",
      short_description: "",
      detailed_overview: "",
      difficulty_label: "Beginner to Advanced",
      language: "English",
      learning_format: "self_paced",
      level: "beginner_to_advanced",
      thumbnail_url: "",
      banner_url: "",
      promo_video_url: "",
      syllabus_pdf_url: "",
      instructor_name: "",
      instructor_headline: "",
      instructor_bio: "",
      display_order: courses.length + 1,
      original_price_rupees: "",
      selling_price_rupees: "",
      discount_percent: "",
      coupon_eligible: false,
      access_validity: "",
      certificate_eligible: false,
      certificate_title: "",
      certificate_template: "",
      min_pass_percent: "",
      completion_criteria: "",
      learning_outcomes_text: "",
      skills_covered_text: "",
      prerequisites_text: "",
      target_audience_text: "",
      career_opportunities_text: "",
      tools_technologies_text: "",
      meta_title: "",
      meta_description: "",
      og_title: "",
      og_description: "",
      status: "draft",
      enrollment_enabled: false,
      is_featured: false,
      is_bestseller: false,
      is_new: false,
    });
  };

  const saveCourse = async () => {
    setBusy(true);
    try {
      const splitLines = (v: unknown) =>
        String(v ?? "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      const splitCommas = (v: unknown) =>
        String(v ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      const toPaise = (v: unknown) => {
        const s = String(v ?? "").trim();
        if (!s) return null;
        const n = Number(s);
        return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
      };
      const toNumOrNull = (v: unknown) => {
        const s = String(v ?? "").trim();
        if (!s) return null;
        const n = Number(s);
        return Number.isFinite(n) ? n : null;
      };

      const payload = {
        course_code: String(draft.course_code ?? "").trim() || null,
        title: String(draft.title ?? "").trim(),
        slug: String(draft.slug ?? "").trim(),
        school_id: String(draft.school_id ?? "").trim() || null,
        category_id: String(draft.category_id ?? "").trim() || null,
        tagline: String(draft.tagline ?? "").trim() || null,
        subtitle: String(draft.tagline ?? "").trim(),
        short_description: String(draft.short_description ?? "").trim() || null,
        detailed_overview: String(draft.detailed_overview ?? "").trim() || null,
        difficulty_label: String(draft.difficulty_label ?? "Beginner to Advanced").trim(),
        language: String(draft.language ?? "English").trim(),
        learning_format: String(draft.learning_format ?? "self_paced").trim(),
        level: draft.level,
        thumbnail_url: String(draft.thumbnail_url ?? "").trim() || null,
        banner_url: String(draft.banner_url ?? "").trim() || null,
        promo_video_url: String(draft.promo_video_url ?? "").trim() || null,
        syllabus_pdf_url: String(draft.syllabus_pdf_url ?? "").trim() || null,
        instructor_name: String(draft.instructor_name ?? "").trim() || null,
        instructor_headline: String(draft.instructor_headline ?? "").trim() || null,
        instructor_bio: String(draft.instructor_bio ?? "").trim() || null,
        display_order: Number(draft.display_order ?? 0),
        original_price_paise: toPaise(draft.original_price_rupees),
        selling_price_paise: toPaise(draft.selling_price_rupees),
        discount_percent: toNumOrNull(draft.discount_percent),
        coupon_eligible: Boolean(draft.coupon_eligible),
        currency: "INR",
        access_validity: String(draft.access_validity ?? "").trim() || null,
        certificate_eligible: Boolean(draft.certificate_eligible),
        certificate_title: String(draft.certificate_title ?? "").trim() || null,
        certificate_template: String(draft.certificate_template ?? "").trim() || null,
        min_pass_percent: toNumOrNull(draft.min_pass_percent),
        completion_criteria: String(draft.completion_criteria ?? "").trim() || null,
        learning_outcomes: splitLines(draft.learning_outcomes_text),
        learning_objectives: splitLines(draft.learning_outcomes_text),
        skills_covered: splitCommas(draft.skills_covered_text),
        prerequisites: splitLines(draft.prerequisites_text),
        target_audience: splitLines(draft.target_audience_text),
        career_opportunities: splitLines(draft.career_opportunities_text),
        tools_technologies: splitCommas(draft.tools_technologies_text),
        meta_title: String(draft.meta_title ?? "").trim() || null,
        meta_description: String(draft.meta_description ?? "").trim() || null,
        og_title: String(draft.og_title ?? "").trim() || null,
        og_description: String(draft.og_description ?? "").trim() || null,
        status: draft.status,
        enrollment_enabled: Boolean(draft.enrollment_enabled),
        is_featured: Boolean(draft.is_featured),
        is_bestseller: Boolean(draft.is_bestseller),
        is_new: Boolean(draft.is_new),
      };

      const url = isNewCourse ? "/api/admin/courses" : `/api/admin/courses/${editingCourse?.id}`;
      const method = isNewCourse ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showMsg("err", json.error?.message ?? "Could not save course.");
        return;
      }
      showMsg("ok", isNewCourse ? "Course created in Supabase." : "Course changes persisted.");
      setEditingCourse(null);
      await refreshCatalogue();
    } finally {
      setBusy(false);
    }
  };

  const handleAssetUpload = async (file: File, targetField: "thumbnail_url" | "banner_url" | "syllabus_pdf_url") => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", String(draft.slug || "courses"));
      const res = await fetch("/api/admin/assets/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showMsg("err", json.error?.message ?? "Upload failed.");
        return;
      }
      setDraft((d) => ({ ...d, [targetField]: json.data.publicUrl }));
      showMsg("ok", "File uploaded to Supabase Storage.");
    } finally {
      setBusy(false);
    }
  };

  const handleBulkStatus = async (status: CourseStatus) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulk_status", ids: selectedIds, status }),
      });
      if (res.ok) {
        setCourses((prev) =>
          prev.map((c) => (selectedIds.includes(c.id) ? { ...c, status } : c))
        );
        setSelectedIds([]);
        showMsg("ok", `Updated ${selectedIds.length} course(s) to ${STATUS_LABEL[status]}.`);
      } else {
        showMsg("err", "Bulk update failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDropCourse = async (targetId: string) => {
    if (!draggingId || draggingId === targetId) return;
    const fromIdx = courses.findIndex((c) => c.id === draggingId);
    const toIdx = courses.findIndex((c) => c.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...courses];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved!);
    const reindexed = next.map((c, idx) => ({ ...c, displayOrder: idx + 1 }));
    setCourses(reindexed);
    setDraggingId(null);

    await fetch("/api/admin/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        order: reindexed.map((c) => ({ id: c.id, display_order: c.displayOrder })),
      }),
    });
    showMsg("ok", "Display order saved.");
  };

  const duplicateCourse = async (courseId: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/duplicate`, { method: "POST" });
      if (res.ok) {
        showMsg("ok", "Course duplicated as draft.");
        await refreshCatalogue();
      } else {
        showMsg("err", "Could not duplicate course.");
      }
    } finally {
      setBusy(false);
    }
  };

  const archiveOrRestore = async (course: CourseDTO) => {
    setBusy(true);
    try {
      const nextStatus: CourseStatus = course.status === "archived" ? "draft" : "archived";
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, enrollment_enabled: false }),
      });
      if (res.ok) {
        setCourses((prev) =>
          prev.map((c) => (c.id === course.id ? { ...c, status: nextStatus } : c))
        );
        showMsg("ok", `${course.title} moved to ${STATUS_LABEL[nextStatus]}.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const addCurriculumItem = async (payload: Record<string, unknown>): Promise<boolean> => {
    if (!editingCourse || isNewCourse) return false;
    const res = await fetch(`/api/admin/courses/${editingCourse.id}/curriculum`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const refreshed = await fetch(`/api/admin/courses/${editingCourse.id}/curriculum`);
      const json = await refreshed.json();
      if (json.ok) setCurrData(json.data);
      showMsg("ok", "Curriculum item saved.");
      return true;
    }
    const err = await res.json();
    showMsg("err", err.error?.message ?? "Could not add item.");
    return false;
  };

  const updateCurriculumItem = async (payload: Record<string, unknown>): Promise<boolean> => {
    if (!editingCourse || isNewCourse) return false;
    const res = await fetch(`/api/admin/courses/${editingCourse.id}/curriculum`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const refreshed = await fetch(`/api/admin/courses/${editingCourse.id}/curriculum`);
      const json = await refreshed.json();
      if (json.ok) setCurrData(json.data);
      showMsg("ok", "Lesson media updated.");
      return true;
    }
    const err = await res.json();
    showMsg("err", err.error?.message ?? "Could not update item.");
    return false;
  };

  const removeCurriculumItem = async (entity: string, itemId: string) => {
    if (!editingCourse || isNewCourse) return;
    const res = await fetch(`/api/admin/courses/${editingCourse.id}/curriculum`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, item_id: itemId }),
    });
    if (res.ok) {
      const refreshed = await fetch(`/api/admin/courses/${editingCourse.id}/curriculum`);
      const json = await refreshed.json();
      if (json.ok) setCurrData(json.data);
    }
  };

  const createSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/schools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...schoolForm, sort_order: schools.length + 1 }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setSchools((prev) => [
        ...prev,
        {
          id: json.data.id,
          code: json.data.code,
          slug: json.data.slug,
          name: json.data.name,
          displayCategory: json.data.display_category,
          description: json.data.description,
          sortOrder: json.data.sort_order,
          active: json.data.active,
          createdAt: json.data.created_at,
          updatedAt: json.data.updated_at,
        },
      ]);
      setSchoolForm({ code: "", slug: "", name: "", display_category: "", description: "" });
      showMsg("ok", "School created.");
    } else {
      showMsg("err", json.error?.message ?? "Failed to create school.");
    }
  };

  const handleCategoryImageUpload = async (file: File, target: "create" | "edit") => {
    if (!["image/webp", "image/png", "image/jpeg"].includes(file.type)) {
      showMsg("err", "Please upload a WebP, PNG, or JPEG image.");
      return;
    }
    setCatUploading(target);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "domains");
      const res = await fetch("/api/admin/assets/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showMsg("err", json.error?.message ?? "Image upload failed.");
        return;
      }
      const url = String(json.data.publicUrl);
      if (target === "create") {
        setCatForm((f) => ({ ...f, image_url: url }));
      } else {
        setEditCatDraft((f) => ({ ...f, image_url: url }));
      }
      showMsg("ok", "Domain image uploaded.");
    } finally {
      setCatUploading(null);
    }
  };

  const startEditCategory = (cat: CategoryDTO) => {
    setEditingCatId(cat.id);
    setEditCatDraft({
      slug: cat.slug,
      name: cat.name,
      description: cat.description,
      school_id: cat.schoolId ?? "",
      image_url: cat.imageUrl ?? "",
    });
  };

  const saveCategoryEdit = async (catId: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/categories/${catId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: editCatDraft.slug,
          name: editCatDraft.name,
          description: editCatDraft.description,
          school_id: editCatDraft.school_id || null,
          image_url: editCatDraft.image_url.trim() || null,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        const linkedSchool = schools.find((s) => s.id === json.data.school_id);
        setCategories((prev) =>
          prev.map((c) =>
            c.id === catId
              ? {
                  ...c,
                  slug: json.data.slug,
                  name: json.data.name,
                  description: json.data.description ?? "",
                  imageUrl: json.data.image_url ?? null,
                  schoolId: json.data.school_id ?? null,
                  schoolName: linkedSchool?.name ?? null,
                  active: json.data.active ?? c.active,
                }
              : c
          )
        );
        setEditingCatId(null);
        showMsg("ok", "Category updated.");
      } else {
        showMsg("err", json.error?.message ?? "Failed to update category.");
      }
    } finally {
      setBusy(false);
    }
  };

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: catForm.slug,
        name: catForm.name,
        description: catForm.description,
        school_id: catForm.school_id || null,
        image_url: catForm.image_url.trim() || null,
        sort_order: categories.length + 1,
      }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      const linkedSchool = schools.find((s) => s.id === json.data.school_id);
      setCategories((prev) => [
        ...prev,
        {
          id: json.data.id,
          slug: json.data.slug,
          name: json.data.name,
          description: json.data.description,
          imageUrl: json.data.image_url ?? null,
          sortOrder: json.data.sort_order,
          schoolId: json.data.school_id,
          schoolName: linkedSchool?.name ?? null,
          active: json.data.active,
        },
      ]);
      setCatForm({ slug: "", name: "", description: "", school_id: "", image_url: "" });
      showMsg("ok", "Category created.");
    } else {
      showMsg("err", json.error?.message ?? "Failed to create category.");
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className={cn(
            "px-4 py-3 rounded-[12px] text-[13.5px] font-medium flex items-center justify-between border",
            feedback.kind === "ok"
              ? "bg-[var(--mw-success-bg)] border-[var(--mw-success)]/30 text-[var(--mw-success)]"
              : "bg-[var(--mw-danger-bg)] border-[var(--mw-danger)]/30 text-[var(--mw-danger)]"
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--mw-border)] pb-4">
        <div className="flex items-center gap-1.5">
          {[
            { id: "courses" as const, label: `Courses (${courses.length})`, icon: BookOpen },
            { id: "schools" as const, label: `Schools (${schools.length})`, icon: Building2 },
            { id: "categories" as const, label: `Categories (${categories.length})`, icon: Layers },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "min-h-[40px] px-4 rounded-full text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors",
                tab === id
                  ? "bg-[var(--mw-ink)] text-[var(--mw-bg)]"
                  : "text-[var(--mw-ink-muted)] hover:bg-[var(--mw-surface-muted)]"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === "courses" && (
          <button
            type="button"
            onClick={openNewCourse}
            className="min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            New course
          </button>
        )}
      </div>

      {/* COURSES TAB */}
      {tab === "courses" && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search course ID, title, slug, school…"
                className="w-full h-[42px] pl-10 pr-4 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14px]"
              />
            </div>
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="h-[42px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px]"
            >
              <option value="all">All schools</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-[42px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px]"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="coming_soon">Coming Soon</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-[12px] bg-[var(--mw-gold-soft)] border border-[var(--mw-gold)]/30 text-[13px]">
              <span className="font-medium tabular">{selectedIds.length} selected</span>
              <span className="text-[var(--mw-border-strong)]">|</span>
              {(["published", "coming_soon", "draft", "archived"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={busy}
                  onClick={() => handleBulkStatus(st)}
                  className="px-3 py-1 rounded-full bg-[var(--mw-surface)] border border-[var(--mw-border-strong)] font-medium hover:opacity-80"
                >
                  Set {STATUS_LABEL[st]}
                </button>
              ))}
            </div>
          )}

          <div className="overflow-x-auto border border-[var(--mw-border)] rounded-[14px] bg-[var(--mw-surface)]">
            <table className="w-full text-left text-[13.5px] border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-[var(--mw-border)] text-[12px] text-[var(--mw-ink-subtle)]">
                  <th className="py-3 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={
                        filteredCourses.length > 0 && selectedIds.length === filteredCourses.length
                      }
                      onChange={(e) =>
                        setSelectedIds(e.target.checked ? filteredCourses.map((c) => c.id) : [])
                      }
                    />
                  </th>
                  <th className="py-3 px-2 w-8" />
                  <th className="py-3 px-3 font-medium">Course</th>
                  <th className="py-3 px-3 font-medium">School / Category</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium">Price</th>
                  <th className="py-3 px-3 font-medium">Curriculum</th>
                  <th className="py-3 pr-4 pl-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--mw-border)]">
                {filteredCourses.map((c) => (
                  <tr
                    key={c.id}
                    draggable
                    onDragStart={() => setDraggingId(c.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropCourse(c.id)}
                    className={cn(
                      "hover:bg-[var(--mw-bg-alt)]/50 transition-colors",
                      draggingId === c.id && "opacity-50"
                    )}
                  >
                    <td className="py-3 pl-4 pr-2">
                      <input
                        type="checkbox"
                        aria-label={`Select ${c.title}`}
                        checked={selectedIds.includes(c.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id)
                          )
                        }
                      />
                    </td>
                    <td className="py-3 px-2 text-[var(--mw-ink-subtle)] cursor-grab" title="Drag to reorder">
                      <GripVertical className="w-4 h-4" />
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-mono text-[11.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                        {c.courseCode ?? "—"}
                      </p>
                      <button
                        type="button"
                        onClick={() => openEditor(c)}
                        className="font-medium text-[var(--mw-ink)] hover:underline text-left"
                      >
                        {c.title}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-[var(--mw-ink-muted)]">
                      <p className="text-[13px] truncate max-w-[230px]">{c.schoolName ?? "—"}</p>
                      <p className="text-[12px] text-[var(--mw-ink-subtle)]">{c.categoryName}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={cn(
                          "inline-block px-2.5 py-0.5 rounded-full text-[11.5px] font-medium whitespace-nowrap",
                          STATUS_STYLE[c.status]
                        )}
                      >
                        {STATUS_LABEL[c.status]}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[13px] tabular text-[var(--mw-ink-muted)]">
                      {formatPriceState(c.sellingPricePaise)}
                    </td>
                    <td className="py-3 px-3 text-[12px] tabular text-[var(--mw-ink-subtle)] whitespace-nowrap">
                      {c.stats.modulesCount} mod · {c.stats.submodulesCount} sub ·{" "}
                      {c.stats.quizzesCount} quiz
                      {c.stats.totalVideoDurationSeconds > 0
                        ? ` · ${formatDuration(c.stats.totalVideoDurationSeconds)}`
                        : ""}
                    </td>
                    <td className="py-3 pr-4 pl-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditor(c)}
                          className="px-2.5 py-1.5 rounded-lg border border-[var(--mw-border-strong)] text-[12px] font-medium hover:bg-[var(--mw-bg-alt)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateCourse(c.id)}
                          title="Duplicate as draft"
                          aria-label={`Duplicate ${c.title}`}
                          className="p-1.5 rounded-lg text-[var(--mw-ink-muted)] hover:bg-[var(--mw-bg-alt)]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => archiveOrRestore(c)}
                          title={c.status === "archived" ? "Restore to draft" : "Archive course"}
                          aria-label={c.status === "archived" ? "Restore" : "Archive"}
                          className="p-1.5 rounded-lg text-[var(--mw-ink-muted)] hover:bg-[var(--mw-bg-alt)]"
                        >
                          {c.status === "archived" ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <Archive className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <Link
                          href={`/course/${c.slug}`}
                          target="_blank"
                          title="Preview course"
                          aria-label={`Preview ${c.title}`}
                          className="p-1.5 rounded-lg text-[var(--mw-ink-muted)] hover:bg-[var(--mw-bg-alt)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredCourses.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[var(--mw-ink-subtle)]">
                      No courses match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCHOOLS TAB */}
      {tab === "schools" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {schools.map((s) => (
              <div
                key={s.id}
                className="p-5 rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {s.code}
                  </span>
                  <span className="text-[12px] text-[var(--mw-ink-subtle)]">
                    {courses.filter((c) => c.schoolId === s.id).length} courses
                  </span>
                </div>
                <h3 className="text-[17px] font-medium text-[var(--mw-ink)]">{s.name}</h3>
                <p className="text-[13px] text-[var(--mw-ink-muted)]">
                  Category: {s.displayCategory} · Slug: <code>{s.slug}</code>
                </p>
                {s.description && (
                  <p className="text-[13.5px] text-[var(--mw-ink-subtle)] pt-1">{s.description}</p>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={createSchool}
            className="lg:col-span-5 p-6 rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] space-y-4 h-fit"
          >
            <h3 className="text-[16px] font-medium text-[var(--mw-ink)]">Create school</h3>
            {(
              [
                ["code", "School code (e.g. SCHOOL-04)"],
                ["name", "Official school name"],
                ["display_category", "Display category"],
                ["slug", "URL slug (lowercase-hyphens)"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="block space-y-1">
                <span className="text-[12.5px] text-[var(--mw-ink-muted)]">{label}</span>
                <input
                  required
                  value={schoolForm[k]}
                  onChange={(e) => setSchoolForm((f) => ({ ...f, [k]: e.target.value }))}
                  className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
                />
              </label>
            ))}
            <label className="block space-y-1">
              <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Description</span>
              <textarea
                rows={3}
                value={schoolForm.description}
                onChange={(e) => setSchoolForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
              />
            </label>
            <button
              type="submit"
              className="w-full h-[42px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
            >
              Add school
            </button>
          </form>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {categories.map((cat) => {
              const isEditing = editingCatId === cat.id;
              const courseCount = courses.filter((c) => c.categoryId === cat.id).length;

              return (
                <div
                  key={cat.id}
                  className="p-5 rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] space-y-4"
                >
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-medium text-[var(--mw-ink)]">
                          Edit category
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingCatId(null)}
                          className="p-1.5 rounded-full hover:bg-[var(--mw-bg-alt)] text-[var(--mw-ink-muted)]"
                          aria-label="Cancel edit"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-[12px] text-[var(--mw-ink-muted)]">Category name</span>
                          <input
                            required
                            value={editCatDraft.name}
                            onChange={(e) => setEditCatDraft((d) => ({ ...d, name: e.target.value }))}
                            className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[12px] text-[var(--mw-ink-muted)]">Slug</span>
                          <input
                            required
                            value={editCatDraft.slug}
                            onChange={(e) => setEditCatDraft((d) => ({ ...d, slug: e.target.value }))}
                            className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-[12px] text-[var(--mw-ink-muted)]">Parent school</span>
                        <select
                          value={editCatDraft.school_id}
                          onChange={(e) => setEditCatDraft((d) => ({ ...d, school_id: e.target.value }))}
                          className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
                        >
                          <option value="">None</option>
                          {schools.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1">
                        <span className="text-[12px] text-[var(--mw-ink-muted)]">Description</span>
                        <textarea
                          rows={2}
                          value={editCatDraft.description}
                          onChange={(e) => setEditCatDraft((d) => ({ ...d, description: e.target.value }))}
                          className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
                        />
                      </label>

                      {/* Domain showcase image */}
                      <div className="space-y-2">
                        <span className="block text-[12px] text-[var(--mw-ink-muted)]">
                          Domain showcase image
                        </span>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="relative w-24 h-16 rounded-[10px] overflow-hidden border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] shrink-0 flex items-center justify-center">
                            {editCatDraft.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={editCatDraft.image_url}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-[var(--mw-ink-subtle)]" />
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px] font-medium text-[var(--mw-ink)] cursor-pointer hover:bg-[var(--mw-bg-alt)]">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{catUploading === "edit" ? "Uploading…" : "Upload image"}</span>
                                <input
                                  type="file"
                                  accept="image/webp,image/png,image/jpeg"
                                  className="hidden"
                                  disabled={catUploading !== null}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) void handleCategoryImageUpload(file, "edit");
                                    e.target.value = "";
                                  }}
                                />
                              </label>
                              {editCatDraft.image_url && (
                                <button
                                  type="button"
                                  onClick={() => setEditCatDraft((d) => ({ ...d, image_url: "" }))}
                                  className="inline-flex items-center gap-1 h-[34px] px-3 rounded-full text-[12.5px] text-[var(--mw-danger)] hover:bg-[var(--mw-danger-bg)]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                            <input
                              type="text"
                              placeholder="Or paste https:// image URL"
                              value={editCatDraft.image_url}
                              onChange={(e) => setEditCatDraft((d) => ({ ...d, image_url: e.target.value }))}
                              className="w-full h-[34px] px-3 rounded-[8px] border border-[var(--mw-border)] bg-[var(--mw-bg)] text-[12.5px]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--mw-border)]">
                        <button
                          type="button"
                          onClick={() => setEditingCatId(null)}
                          className="h-[36px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium text-[var(--mw-ink)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={busy || catUploading !== null}
                          onClick={() => void saveCategoryEdit(cat.id)}
                          className="h-[36px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save changes</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="relative w-20 h-14 rounded-[10px] overflow-hidden border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] shrink-0 flex items-center justify-center">
                          {cat.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cat.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-[var(--mw-ink-subtle)]" aria-hidden="true" />
                          )}
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h3 className="text-[16px] font-medium text-[var(--mw-ink)]">{cat.name}</h3>
                          <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                            Slug: <code>{cat.slug}</code> · School: {cat.schoolName ?? "Unassigned"}
                          </p>
                          {cat.description && (
                            <p className="text-[13.5px] text-[var(--mw-ink-muted)]">{cat.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-[12px] text-[var(--mw-ink-subtle)] tabular">
                          {courseCount} {courseCount === 1 ? "course" : "courses"}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-bg-alt)]"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <form
            onSubmit={createCategory}
            className="lg:col-span-5 p-6 rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] space-y-4 h-fit"
          >
            <h3 className="text-[16px] font-medium text-[var(--mw-ink)]">Create category</h3>
            <label className="block space-y-1">
              <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Category name</span>
              <input
                required
                value={catForm.name}
                onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Slug</span>
              <input
                required
                value={catForm.slug}
                onChange={(e) => setCatForm((f) => ({ ...f, slug: e.target.value }))}
                className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Parent school</span>
              <select
                value={catForm.school_id}
                onChange={(e) => setCatForm((f) => ({ ...f, school_id: e.target.value }))}
                className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
              >
                <option value="">None</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Description</span>
              <textarea
                rows={3}
                value={catForm.description}
                onChange={(e) => setCatForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
              />
            </label>

            {/* Domain showcase image */}
            <div className="space-y-2">
              <span className="block text-[12.5px] text-[var(--mw-ink-muted)]">
                Domain image (homepage showcase)
              </span>
              <div className="flex items-center gap-3">
                <div className="relative w-20 h-14 rounded-[10px] overflow-hidden border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] shrink-0 flex items-center justify-center">
                  {catForm.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={catForm.image_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-[var(--mw-ink-subtle)]" />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px] font-medium text-[var(--mw-ink)] cursor-pointer hover:bg-[var(--mw-bg-alt)]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{catUploading === "create" ? "Uploading…" : "Upload image"}</span>
                    <input
                      type="file"
                      accept="image/webp,image/png,image/jpeg"
                      className="hidden"
                      disabled={catUploading !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleCategoryImageUpload(file, "create");
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {catForm.image_url && (
                    <button
                      type="button"
                      onClick={() => setCatForm((f) => ({ ...f, image_url: "" }))}
                      className="inline-flex items-center gap-1 h-[36px] px-2.5 rounded-full text-[12.5px] text-[var(--mw-danger)] hover:bg-[var(--mw-danger-bg)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                placeholder="Or paste https:// image URL"
                value={catForm.image_url}
                onChange={(e) => setCatForm((f) => ({ ...f, image_url: e.target.value }))}
                className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px]"
              />
              <p className="text-[11.5px] text-[var(--mw-ink-subtle)]">
                WebP, PNG, or JPEG (recommended 16:10 or square). Displayed on the homepage Explore by domain section.
              </p>
            </div>

            <button
              type="submit"
              disabled={catUploading !== null}
              className="w-full h-[42px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium disabled:opacity-50"
            >
              Add category
            </button>
          </form>
        </div>
      )}

      {/* FULL COURSE EDITOR MODAL */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="w-full max-w-[920px] max-h-[92vh] rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] flex flex-col overflow-hidden">
            <div className="shrink-0 px-6 py-4 border-b border-[var(--mw-border)] flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">
                  {isNewCourse ? "Create course" : `Edit · ${editingCourse.courseCode ?? ""} ${editingCourse.title}`}
                </h2>
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                  Saved directly to Supabase with administrator audit logging.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                aria-label="Close editor"
                className="p-2 rounded-full hover:bg-[var(--mw-bg-alt)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="shrink-0 px-6 pt-2 border-b border-[var(--mw-border)] bg-[var(--mw-surface)] flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  ["basic", "Basic"],
                  ["academic", "Academic"],
                  ["commercial", "Commercial"],
                  ["certification", "Certification"],
                  ["curriculum", "Curriculum"],
                  ["seo", "SEO & Publish"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setEditorTab(id)}
                  className={cn(
                    "shrink-0 px-4 py-3 text-[13.5px] font-medium border-b-2 -mb-px whitespace-nowrap transition-colors",
                    editorTab === id
                      ? "border-[var(--mw-gold)] text-[var(--mw-ink)]"
                      : "border-transparent text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-[14px]">
              {editorTab === "basic" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Course ID</span>
                    <input
                      value={String(draft.course_code ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, course_code: e.target.value }))}
                      placeholder="MW-CS-006"
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Course slug</span>
                    <input
                      value={String(draft.slug ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
                      placeholder="course-url-slug"
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Course title</span>
                    <input
                      value={String(draft.title ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">School</span>
                    <select
                      value={String(draft.school_id ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, school_id: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    >
                      <option value="">Unassigned</option>
                      {schools.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Category</span>
                    <select
                      value={String(draft.category_id ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, category_id: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    >
                      <option value="">Unassigned</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Tagline</span>
                    <input
                      value={String(draft.tagline ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Short description</span>
                    <textarea
                      rows={3}
                      value={String(draft.short_description ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, short_description: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Detailed overview</span>
                    <textarea
                      rows={5}
                      value={String(draft.detailed_overview ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, detailed_overview: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Difficulty label</span>
                    <input
                      value={String(draft.difficulty_label ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, difficulty_label: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Language</span>
                    <input
                      value={String(draft.language ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, language: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <div className="space-y-2">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)] block">Thumbnail</span>
                    <input
                      value={String(draft.thumbnail_url ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, thumbnail_url: e.target.value }))}
                      placeholder="https://... or upload below"
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                    />
                    <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload thumbnail (WebP/PNG/JPG)</span>
                      <input
                        type="file"
                        accept="image/webp,image/png,image/jpeg"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleAssetUpload(f, "thumbnail_url");
                        }}
                      />
                    </label>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)] block">Syllabus PDF</span>
                    <input
                      value={String(draft.syllabus_pdf_url ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, syllabus_pdf_url: e.target.value }))}
                      placeholder="https://... or upload PDF"
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                    />
                    <label className="inline-flex items-center gap-2 text-[12.5px] cursor-pointer text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload syllabus PDF</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleAssetUpload(f, "syllabus_pdf_url");
                        }}
                      />
                    </label>
                  </div>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Instructor name (leave blank if unconfigured)</span>
                    <input
                      value={String(draft.instructor_name ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, instructor_name: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Instructor headline</span>
                    <input
                      value={String(draft.instructor_headline ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, instructor_headline: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                </div>
              )}

              {editorTab === "academic" && (
                <div className="space-y-4">
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Learning outcomes (one per line)</span>
                    <textarea
                      rows={6}
                      value={String(draft.learning_outcomes_text ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, learning_outcomes_text: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Skills covered (comma-separated)</span>
                    <input
                      value={String(draft.skills_covered_text ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, skills_covered_text: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Tools & technologies (comma-separated)</span>
                    <input
                      value={String(draft.tools_technologies_text ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, tools_technologies_text: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Prerequisites (one per line)</span>
                    <textarea
                      rows={3}
                      value={String(draft.prerequisites_text ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, prerequisites_text: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Target audience (one per line)</span>
                    <textarea
                      rows={3}
                      value={String(draft.target_audience_text ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, target_audience_text: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Career opportunities (one per line)</span>
                    <textarea
                      rows={3}
                      value={String(draft.career_opportunities_text ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, career_opportunities_text: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                </div>
              )}

              {editorTab === "commercial" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Original price (INR — blank = not configured)</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={String(draft.original_price_rupees ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, original_price_rupees: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Selling price (INR — blank = not configured)</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={String(draft.selling_price_rupees ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, selling_price_rupees: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Discount percentage (%)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={String(draft.discount_percent ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, discount_percent: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Access validity</span>
                    <input
                      value={String(draft.access_validity ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, access_validity: e.target.value }))}
                      placeholder="e.g. Lifetime access"
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
                    {([
                      ["coupon_eligible", "Coupon eligible"],
                      ["is_featured", "Featured"],
                      ["is_bestseller", "Bestseller"],
                      ["is_new", "New course"],
                    ] as const).map(([k, label]) => (
                      <label key={k} className="inline-flex items-center gap-2 text-[13.5px]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft[k])}
                          onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.checked }))}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {editorTab === "certification" && (
                <div className="space-y-4">
                  <label className="inline-flex items-center gap-2 text-[14px]">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.certificate_eligible)}
                      onChange={(e) => setDraft((d) => ({ ...d, certificate_eligible: e.target.checked }))}
                    />
                    Certificate eligible upon completion
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1">
                      <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Certificate title</span>
                      <input
                        value={String(draft.certificate_title ?? "")}
                        onChange={(e) => setDraft((d) => ({ ...d, certificate_title: e.target.value }))}
                        className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Minimum passing %</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={String(draft.min_pass_percent ?? "")}
                        onChange={(e) => setDraft((d) => ({ ...d, min_pass_percent: e.target.value }))}
                        className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                      />
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Completion criteria</span>
                    <textarea
                      rows={3}
                      value={String(draft.completion_criteria ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, completion_criteria: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                </div>
              )}

              {editorTab === "curriculum" && (
                <div className="space-y-6">
                  {isNewCourse ? (
                    <p className="text-[var(--mw-ink-muted)]">
                      Save the course first to add dynamic learning stages, modules, submodules, quizzes, and resources.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                        {[
                          ["Stages", currData?.stages.length ?? 0],
                          ["Modules", currData?.modules.length ?? 0],
                          ["Submodules", currData?.submodules.length ?? 0],
                          ["Quizzes", currData?.quizzes.length ?? 0],
                        ].map(([lbl, num]) => (
                          <div key={String(lbl)} className="p-3 rounded-[12px] bg-[var(--mw-bg)] border border-[var(--mw-border)]">
                            <p className="text-[20px] font-medium tabular">{num}</p>
                            <p className="text-[12px] text-[var(--mw-ink-subtle)]">{lbl}</p>
                          </div>
                        ))}
                      </div>

                      {/* Add Learning Stage */}
                      <div className="flex gap-2">
                        <input
                          value={newStageTitle}
                          onChange={(e) => setNewStageTitle(e.target.value)}
                          placeholder="New learning stage title…"
                          className="flex-1 h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newStageTitle.trim()) return;
                            addCurriculumItem({
                              entity: "stage",
                              position: (currData?.stages.length ?? 0) + 1,
                              title: newStageTitle.trim(),
                            });
                            setNewStageTitle("");
                          }}
                          className="px-4 h-[38px] rounded-[10px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium"
                        >
                          Add stage
                        </button>
                      </div>

                      {/* Add Module */}
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={newModuleStageId}
                          onChange={(e) => setNewModuleStageId(e.target.value)}
                          className="h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px]"
                        >
                          <option value="">No stage</option>
                          {currData?.stages.map((st) => (
                            <option key={st.id} value={st.id}>
                              Stage {st.position}: {st.title}
                            </option>
                          ))}
                        </select>
                        <input
                          value={newModuleTitle}
                          onChange={(e) => setNewModuleTitle(e.target.value)}
                          placeholder="New module title…"
                          className="flex-1 min-w-[200px] h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newModuleTitle.trim()) return;
                            addCurriculumItem({
                              entity: "module",
                              stage_id: newModuleStageId || null,
                              position: (currData?.modules.length ?? 0) + 1,
                              title: newModuleTitle.trim(),
                            });
                            setNewModuleTitle("");
                          }}
                          className="px-4 h-[38px] rounded-[10px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium"
                        >
                          Add module
                        </button>
                      </div>

                      {/* Add Submodule (with YouTube Unlisted URL & PDF Notes) / Quiz */}
                      {currData && currData.modules.length > 0 && (
                        <div className="space-y-3 pt-1">
                          <div className="p-3.5 rounded-[12px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/30 space-y-2.5">
                            <p className="text-[12px] font-medium text-[var(--mw-ink-muted)]">
                              Add lesson (YouTube Unlisted video &amp; optional PDF notes)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                              <select
                                value={newSubModuleId}
                                onChange={(e) => setNewSubModuleId(e.target.value)}
                                className="sm:col-span-3 h-[38px] px-2.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                              >
                                <option value="">Module…</option>
                                {currData.modules.map((m) => (
                                  <option key={m.id} value={m.id}>
                                    {m.title}
                                  </option>
                                ))}
                              </select>
                              <input
                                value={newSubTitle}
                                onChange={(e) => setNewSubTitle(e.target.value)}
                                placeholder="Lesson title…"
                                className="sm:col-span-6 h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px]"
                              />
                              <input
                                type="number"
                                min={0}
                                value={newSubDuration}
                                onChange={(e) => setNewSubDuration(e.target.value)}
                                placeholder="Duration (sec)"
                                className="sm:col-span-3 h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px]"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                              <input
                                value={newSubVideoUrl}
                                onChange={(e) => setNewSubVideoUrl(e.target.value)}
                                placeholder="YouTube Unlisted URL (youtu.be/... or watch?v=...)"
                                className="sm:col-span-5 h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                              />
                              <input
                                value={newSubPdfUrl}
                                onChange={(e) => setNewSubPdfUrl(e.target.value)}
                                placeholder="PDF notes URL (Google Drive or HTTPS)"
                                className="sm:col-span-5 h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!newSubTitle.trim() || !newSubModuleId) return;
                                  const pos =
                                    currData.submodules.filter((s) => s.module_id === newSubModuleId).length + 1;
                                  const ok = await addCurriculumItem({
                                    entity: "submodule",
                                    module_id: newSubModuleId,
                                    position: pos,
                                    title: newSubTitle.trim(),
                                    duration_seconds: Math.max(0, Number.parseInt(newSubDuration || "0", 10) || 0),
                                    video_url: newSubVideoUrl.trim() || null,
                                    pdf_url: newSubPdfUrl.trim() || null,
                                  });
                                  if (ok) {
                                    setNewSubTitle("");
                                    setNewSubVideoUrl("");
                                    setNewSubPdfUrl("");
                                    setNewSubDuration("");
                                  }
                                }}
                                className="sm:col-span-2 px-3 h-[38px] rounded-[10px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12.5px] font-medium"
                              >
                                + Lesson
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <select
                              value={newQuizModuleId}
                              onChange={(e) => setNewQuizModuleId(e.target.value)}
                              className="h-[38px] px-2.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px] max-w-[180px]"
                            >
                              <option value="">Module…</option>
                              {currData.modules.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.title}
                                </option>
                              ))}
                            </select>
                            <input
                              value={newQuizTitle}
                              onChange={(e) => setNewQuizTitle(e.target.value)}
                              placeholder="Module quiz title…"
                              className="flex-1 min-w-[200px] h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!newQuizTitle.trim() || !newQuizModuleId) return;
                                addCurriculumItem({
                                  entity: "quiz",
                                  module_id: newQuizModuleId,
                                  title: newQuizTitle.trim(),
                                });
                                setNewQuizTitle("");
                              }}
                              className="px-4 h-[38px] rounded-[10px] border border-[var(--mw-border-strong)] text-[12.5px] font-medium"
                            >
                              + Quiz
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Existing Learning Stages */}
                      {(currData?.stages ?? []).length > 0 && (
                        <div className="divide-y divide-[var(--mw-border)] border-t border-[var(--mw-border)] pt-3">
                          <p className="text-[11.5px] font-medium uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)] pb-2">
                            Learning stages
                          </p>
                          {currData?.stages.map((st) => {
                            const isEditingStage = editingStageId === st.id;
                            return (
                              <div key={st.id} className="py-2 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[13.5px] font-medium text-[var(--mw-ink)] truncate">
                                    Stage {st.position}: {st.title}
                                  </span>
                                  <div className="flex items-center gap-2.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (isEditingStage) {
                                          setEditingStageId(null);
                                        } else {
                                          setEditingStageId(st.id);
                                          setEditStageTitle(st.title);
                                        }
                                      }}
                                      className="text-[11.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:underline"
                                    >
                                      {isEditingStage ? "Close" : "Rename"}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeCurriculumItem("stage", st.id)}
                                      className="text-[var(--mw-ink-subtle)] hover:text-[var(--mw-danger)]"
                                      aria-label={`Delete Stage ${st.position}`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                {isEditingStage && (
                                  <div className="flex gap-2">
                                    <input
                                      value={editStageTitle}
                                      onChange={(e) => setEditStageTitle(e.target.value)}
                                      placeholder="Stage title…"
                                      className="flex-1 h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setEditingStageId(null)}
                                      className="px-3 h-[34px] rounded-[8px] border border-[var(--mw-border-strong)] text-[12px]"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const nextTitle = editStageTitle.trim();
                                        if (!nextTitle) return;
                                        const ok = await updateCurriculumItem({
                                          entity: "stage",
                                          item_id: st.id,
                                          title: nextTitle,
                                        });
                                        if (ok) setEditingStageId(null);
                                      }}
                                      className="px-3 h-[34px] rounded-[8px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12px] font-medium"
                                    >
                                      Save
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Live tree list */}
                      <div className="divide-y divide-[var(--mw-border)] border-t border-[var(--mw-border)] pt-3">
                        {(currData?.modules ?? []).length === 0 ? (
                          <p className="py-6 text-center text-[13.5px] text-[var(--mw-ink-subtle)]">
                            No curriculum modules added yet. Actual curriculum counts update automatically as you add content.
                          </p>
                        ) : (
                          currData?.modules.map((m) => {
                            const isEditingModule = editingModuleId === m.id;
                            return (
                            <div key={m.id} className="py-3 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-[var(--mw-ink)] truncate">
                                  Module {m.position}: {m.title}
                                </span>
                                <div className="flex items-center gap-2.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isEditingModule) {
                                        setEditingModuleId(null);
                                      } else {
                                        setEditingModuleId(m.id);
                                        setEditModuleDraft({
                                          title: m.title,
                                          stage_id: m.stage_id ?? "",
                                        });
                                      }
                                    }}
                                    className="text-[11.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:underline"
                                  >
                                    {isEditingModule ? "Close" : "Rename"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeCurriculumItem("module", m.id)}
                                    className="text-[var(--mw-ink-subtle)] hover:text-[var(--mw-danger)]"
                                    aria-label={`Delete Module ${m.position}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              {isEditingModule && (
                                <div className="flex flex-wrap gap-2 p-2.5 rounded-[10px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/40">
                                  <select
                                    value={editModuleDraft.stage_id}
                                    onChange={(e) => setEditModuleDraft((d) => ({ ...d, stage_id: e.target.value }))}
                                    className="h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                  >
                                    <option value="">No stage</option>
                                    {currData.stages.map((st) => (
                                      <option key={st.id} value={st.id}>
                                        Stage {st.position}: {st.title}
                                      </option>
                                    ))}
                                  </select>
                                  <input
                                    value={editModuleDraft.title}
                                    onChange={(e) => setEditModuleDraft((d) => ({ ...d, title: e.target.value }))}
                                    placeholder="Module title…"
                                    className="flex-1 min-w-[180px] h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setEditingModuleId(null)}
                                    className="px-3 h-[34px] rounded-[8px] border border-[var(--mw-border-strong)] text-[12px]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextTitle = editModuleDraft.title.trim();
                                      if (!nextTitle) return;
                                      const ok = await updateCurriculumItem({
                                        entity: "module",
                                        item_id: m.id,
                                        title: nextTitle,
                                        stage_id: editModuleDraft.stage_id || null,
                                      });
                                      if (ok) setEditingModuleId(null);
                                    }}
                                    className="px-3 h-[34px] rounded-[8px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12px] font-medium"
                                  >
                                    Save
                                  </button>
                                </div>
                              )}
                              <ul className="pl-4 space-y-1 text-[13px] text-[var(--mw-ink-muted)]">
                                {currData.submodules
                                  .filter((s) => s.module_id === m.id)
                                  .map((s) => {
                                    const isEditingSub = editingSubId === s.id;
                                    return (
                                      <li key={s.id} className="space-y-2 py-1">
                                        <div className="flex items-center justify-between gap-2">
                                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                                            <span className="truncate">
                                              {m.position}.{s.position} {s.title}
                                            </span>
                                            {s.video_url && (
                                              <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                                                YouTube
                                              </span>
                                            )}
                                            {s.pdf_url && (
                                              <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]">
                                                PDF
                                              </span>
                                            )}
                                            {s.duration_seconds > 0 && (
                                              <span className="text-[11px] tabular text-[var(--mw-ink-subtle)]">
                                                {formatDuration(s.duration_seconds)}
                                              </span>
                                            )}
                                          </div>
                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (isEditingSub) {
                                                  setEditingSubId(null);
                                                } else {
                                                  setEditingSubId(s.id);
                                                  setEditSubDraft({
                                                    title: s.title,
                                                    video_url: s.video_url ?? "",
                                                    pdf_url: s.pdf_url ?? "",
                                                    duration_seconds: s.duration_seconds > 0 ? String(s.duration_seconds) : "",
                                                  });
                                                }
                                              }}
                                              className="text-[11.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:underline"
                                            >
                                              {isEditingSub ? "Close" : "Edit media"}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => removeCurriculumItem("submodule", s.id)}
                                              className="text-[var(--mw-ink-subtle)] hover:text-[var(--mw-danger)]"
                                              aria-label={`Delete ${s.title}`}
                                            >
                                              <X className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </div>
                                        {isEditingSub && (
                                          <div className="p-3 rounded-[10px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/40 space-y-2">
                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                              <input
                                                value={editSubDraft.title}
                                                onChange={(e) => setEditSubDraft((d) => ({ ...d, title: e.target.value }))}
                                                placeholder="Lesson title"
                                                className="sm:col-span-8 h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                              />
                                              <input
                                                type="number"
                                                min={0}
                                                value={editSubDraft.duration_seconds}
                                                onChange={(e) => setEditSubDraft((d) => ({ ...d, duration_seconds: e.target.value }))}
                                                placeholder="Duration (sec)"
                                                className="sm:col-span-4 h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                              />
                                            </div>
                                            <input
                                              value={editSubDraft.video_url}
                                              onChange={(e) => setEditSubDraft((d) => ({ ...d, video_url: e.target.value }))}
                                              placeholder="YouTube Unlisted URL (youtu.be/... or youtube.com/watch?v=...)"
                                              className="w-full h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                            />
                                            <input
                                              value={editSubDraft.pdf_url}
                                              onChange={(e) => setEditSubDraft((d) => ({ ...d, pdf_url: e.target.value }))}
                                              placeholder="PDF notes URL (Google Drive or HTTPS)"
                                              className="w-full h-[34px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px]"
                                            />
                                            <div className="flex justify-end gap-2">
                                              <button
                                                type="button"
                                                onClick={() => setEditingSubId(null)}
                                                className="px-3 h-[32px] rounded-[8px] border border-[var(--mw-border-strong)] text-[12px]"
                                              >
                                                Cancel
                                              </button>
                                              <button
                                                type="button"
                                                onClick={async () => {
                                                  const ok = await updateCurriculumItem({
                                                    entity: "submodule",
                                                    item_id: s.id,
                                                    title: editSubDraft.title.trim() || s.title,
                                                    duration_seconds: Math.max(
                                                      0,
                                                      Number.parseInt(editSubDraft.duration_seconds || "0", 10) || 0
                                                    ),
                                                    video_url: editSubDraft.video_url.trim() || null,
                                                    pdf_url: editSubDraft.pdf_url.trim() || null,
                                                  });
                                                  if (ok) setEditingSubId(null);
                                                }}
                                                className="px-3 h-[32px] rounded-[8px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12px] font-medium"
                                              >
                                                Save media
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                      </li>
                                    );
                                  })}
                                {currData.quizzes
                                  .filter((q) => q.module_id === m.id)
                                  .map((q) => {
                                    const isEditingQuiz = editingQuizId === q.id;
                                    return (
                                    <li key={q.id} className="space-y-2 py-1 text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="truncate">Quiz: {q.title}</span>
                                        <div className="flex items-center gap-2 shrink-0">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (isEditingQuiz) {
                                                setEditingQuizId(null);
                                              } else {
                                                setEditingQuizId(q.id);
                                                setEditQuizTitle(q.title);
                                              }
                                            }}
                                            className="text-[11.5px] font-medium hover:underline"
                                          >
                                            {isEditingQuiz ? "Close" : "Rename"}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => removeCurriculumItem("quiz", q.id)}
                                            aria-label={`Delete quiz ${q.title}`}
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                      {isEditingQuiz && (
                                        <div className="flex gap-2">
                                          <input
                                            value={editQuizTitle}
                                            onChange={(e) => setEditQuizTitle(e.target.value)}
                                            placeholder="Quiz title…"
                                            className="flex-1 h-[32px] px-2.5 rounded-[8px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[12.5px] text-[var(--mw-ink)]"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => setEditingQuizId(null)}
                                            className="px-2.5 h-[32px] rounded-[8px] border border-[var(--mw-border-strong)] text-[12px] text-[var(--mw-ink)]"
                                          >
                                            Cancel
                                          </button>
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              const nextTitle = editQuizTitle.trim();
                                              if (!nextTitle) return;
                                              const ok = await updateCurriculumItem({
                                                entity: "quiz",
                                                item_id: q.id,
                                                title: nextTitle,
                                              });
                                              if (ok) setEditingQuizId(null);
                                            }}
                                            className="px-2.5 h-[32px] rounded-[8px] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12px] font-medium"
                                          >
                                            Save
                                          </button>
                                        </div>
                                      )}
                                    </li>
                                    );
                                  })}
                              </ul>
                            </div>
                            );
                          })
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {editorTab === "seo" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1">
                      <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Publication status</span>
                      <select
                        value={String(draft.status ?? "draft")}
                        onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
                        className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                      >
                        <option value="draft">Draft (hidden from public)</option>
                        <option value="coming_soon">Coming Soon (teaser visible)</option>
                        <option value="published">Published (public)</option>
                        <option value="archived">Archived (hidden, preserves records)</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 pt-6 text-[14px]">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.enrollment_enabled)}
                        onChange={(e) => setDraft((d) => ({ ...d, enrollment_enabled: e.target.checked }))}
                      />
                      Enrollment enabled
                    </label>
                  </div>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Meta title</span>
                    <input
                      value={String(draft.meta_title ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, meta_title: e.target.value }))}
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] text-[var(--mw-ink-muted)]">Meta description</span>
                    <textarea
                      rows={3}
                      value={String(draft.meta_description ?? "")}
                      onChange={(e) => setDraft((d) => ({ ...d, meta_description: e.target.value }))}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-3 bg-[var(--mw-bg-alt)]/40">
              <div>
                {!isNewCourse && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      if (!editingCourse) return;
                      setBusy(true);
                      try {
                        const res = await fetch(`/api/admin/courses/${editingCourse.id}/publish`, {
                          method: "POST",
                        });
                        const json = await res.json();
                        if (!res.ok || !json.ok) {
                          showMsg("err", json.error?.message ?? "Could not publish version.");
                          return;
                        }
                        showMsg("ok", "Published immutable course version & enabled enrollment.");
                        setEditingCourse(null);
                        await refreshCatalogue();
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="min-h-[42px] px-5 rounded-full border border-[var(--mw-gold)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] text-[13.5px] font-medium hover:bg-[var(--mw-gold-soft)] transition-colors disabled:opacity-50"
                  >
                    Publish Version Snapshot
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="min-h-[42px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={saveCourse}
                className="min-h-[42px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {busy ? "Saving…" : isNewCourse ? "Create course" : "Save changes"}
              </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
