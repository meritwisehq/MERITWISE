import React from "react";
import { notFound } from "next/navigation";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { LessonStudioClient } from "@/components/learn/LessonStudioClient";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ course: string; lesson: string }>;
}) {
  const { course: courseSlug, lesson: lessonId } = await params;
  const course = await getCourseBySlug(courseSlug);
  if (!course) notFound();

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const currentLesson = allLessons.find((l) => l.id === lessonId || l.externalId === lessonId);
  if (!currentLesson) notFound();

  return <LessonStudioClient course={course} currentLesson={currentLesson} />;
}
