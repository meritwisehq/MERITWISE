import type { CourseDTO } from "@/lib/data/catalogue-source";

export interface ReadinessCheckItem {
  id: string;
  label: string;
  category: "information" | "artwork" | "pricing" | "curriculum" | "assessment" | "instructor";
  passed: boolean;
  blocking: boolean;
  detail: string;
}

export interface CourseReadinessReport {
  readyForEnrolment: boolean;
  score: number;
  totalChecks: number;
  passedChecks: number;
  blockingFailures: ReadinessCheckItem[];
  items: ReadinessCheckItem[];
}

const PLACEHOLDER_PATTERN = /\b(abcd|lorem\s*ipsum|tbd|placeholder|dummy|sample\s+course)\b/i;

/**
 * Evaluates whether a course satisfies MERITWISE's mandatory publishing
 * and paid-enrolment readiness requirements.
 * Prevents publishing or selling courses with placeholder names, missing pricing,
 * or zero lessons while keeping incomplete drafts editable in Admin.
 */
export function evaluateCourseReadiness(
  course: CourseDTO,
  options?: { approvedQuestionCount?: number }
): CourseReadinessReport {
  const items: ReadinessCheckItem[] = [];

  const hasValidTitle =
    Boolean(course.title?.trim()) &&
    course.title.trim().length >= 4 &&
    !PLACEHOLDER_PATTERN.test(course.title);

  items.push({
    id: "title",
    label: "Course title",
    category: "information",
    passed: hasValidTitle,
    blocking: true,
    detail: hasValidTitle ? course.title : "Provide an approved course title without placeholders.",
  });

  const hasValidDescription =
    Boolean((course.shortDescription ?? course.subtitle)?.trim()) &&
    (course.shortDescription ?? course.subtitle).trim().length >= 20 &&
    !PLACEHOLDER_PATTERN.test(course.shortDescription ?? course.subtitle);

  items.push({
    id: "description",
    label: "Course description",
    category: "information",
    passed: hasValidDescription,
    blocking: true,
    detail: hasValidDescription
      ? "Concise description provided."
      : "Add a clear, non-placeholder description (at least 20 characters).",
  });

  const hasOutcomes = course.outcomes.length >= 2;
  items.push({
    id: "outcomes",
    label: "Learning outcomes",
    category: "information",
    passed: hasOutcomes,
    blocking: false,
    detail: hasOutcomes
      ? `${course.outcomes.length} outcomes configured.`
      : "Add at least 2 outcome-oriented statements before opening enrolment.",
  });

  const hasArtwork = Boolean(course.coverImage?.trim());
  items.push({
    id: "artwork",
    label: "Course artwork",
    category: "artwork",
    passed: hasArtwork,
    blocking: true,
    detail: hasArtwork
      ? "Cover artwork reference configured."
      : "Upload or assign an approved 16:9 course cover image.",
  });

  const hasValidPrice =
    course.sellingPricePaise !== null &&
    Number.isInteger(course.sellingPricePaise) &&
    course.sellingPricePaise > 0;

  items.push({
    id: "pricing",
    label: "Selling price",
    category: "pricing",
    passed: hasValidPrice,
    blocking: true,
    detail: hasValidPrice
      ? `Configured at ₹${(course.sellingPricePaise! / 100).toLocaleString("en-IN")} (${course.currency}).`
      : "Set a valid selling price greater than zero (unconfigured prices are never treated as free).",
  });

  const hasModules = course.modules.length > 0;
  const lessonCount = course.modules.reduce(
    (sum, m) => sum + Math.max(m.lessons.length, m.submodules.length),
    0
  );
  const hasLessons = lessonCount > 0;
  const hasPlaceholderModule = course.modules.some((m) => PLACEHOLDER_PATTERN.test(m.title));

  items.push({
    id: "curriculum",
    label: "Curriculum & lessons",
    category: "curriculum",
    passed: hasModules && hasLessons && !hasPlaceholderModule,
    blocking: true,
    detail: !hasModules
      ? "0 modules configured. Add at least one meaningful module."
      : !hasLessons
        ? "0 lessons configured. Add at least one lesson before opening enrolment."
        : hasPlaceholderModule
          ? "One or more module titles contain placeholder text."
          : `${course.modules.length} ${course.modules.length === 1 ? "module" : "modules"}, ${lessonCount} ${lessonCount === 1 ? "lesson" : "lessons"}.`,
  });

  const questionCount = options?.approvedQuestionCount;
  const hasAssessmentConfig =
    questionCount === undefined
      ? course.minPassPercent !== null || course.stats.quizzesCount > 0
      : questionCount >= 5;

  items.push({
    id: "assessment",
    label: "Assessment configuration",
    category: "assessment",
    passed: hasAssessmentConfig,
    blocking: false,
    detail:
      questionCount !== undefined
        ? questionCount >= 5
          ? `${questionCount} approved questions ready.`
          : `${questionCount} approved questions (at least 5 recommended).`
        : hasAssessmentConfig
          ? "Assessment rules configured."
          : "Configure final assessment rules and approved question bank.",
  });

  const instructorName = course.instructor?.name?.trim() ?? "";
  const instructorValid =
    instructorName.length === 0 || !PLACEHOLDER_PATTERN.test(instructorName);

  items.push({
    id: "instructor",
    label: "Instructor attribution",
    category: "instructor",
    passed: instructorValid,
    blocking: true,
    detail: !instructorValid
      ? `Replace placeholder instructor name ("${instructorName}") with verified attribution or leave blank.`
      : instructorName
        ? instructorName
        : "Optional — hidden on public page when unset.",
  });

  const blockingFailures = items.filter((item) => item.blocking && !item.passed);
  const passedChecks = items.filter((item) => item.passed).length;

  return {
    readyForEnrolment: blockingFailures.length === 0,
    score: Math.round((passedChecks / items.length) * 100),
    totalChecks: items.length,
    passedChecks,
    blockingFailures,
    items,
  };
}
