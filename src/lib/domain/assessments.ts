import crypto from "node:crypto";

/**
 * Assessment Engine — Balanced sampling, public-safe payloads, strict server grading.
 * Answer keys & explanations remain strictly server-side / private schema only.
 */

export interface PrivateQuestion {
  id: string;
  topic: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  lessonId: string | null;
  prompt: string;
  choices: { id: string; text: string }[];
  correctId: string;
  explanation: string;
  approved: boolean;
}

export interface PublicQuestionSnapshot {
  questionId: string;
  position: number;
  topic: string;
  prompt: string;
  choices: { id: string; text: string }[];
}

export interface GradeResult {
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passPercent: number;
  passed: boolean;
  classification: "Gold Distinction" | "Distinction" | "First Class" | "Pass" | "Did Not Pass";
  topicBreakdown: Array<{
    topic: string;
    total: number;
    correct: number;
    percent: number;
    reviewLessonIds: string[];
  }>;
}

function secureShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Selects balanced randomized questions grouped by topic and shuffles options once.
 * Strips correctId & explanation so no answer key can ever leak to the client.
 */
export function buildAttemptSnapshot(
  bank: readonly PrivateQuestion[],
  count: number
): { ok: true; snapshot: PublicQuestionSnapshot[]; selectedIds: string[] } | { ok: false; error: string } {
  const approved = bank.filter((q) => q.approved);
  if (approved.length < count) {
    return {
      ok: false,
      error: `Insufficient approved questions (${approved.length} available, ${count} required).`,
    };
  }

  const byTopic = new Map<string, PrivateQuestion[]>();
  for (const q of secureShuffle(approved)) {
    const list = byTopic.get(q.topic) ?? [];
    list.push(q);
    byTopic.set(q.topic, list);
  }

  const selected: PrivateQuestion[] = [];
  const topics = Array.from(byTopic.keys());
  let round = 0;
  while (selected.length < count) {
    let pickedInRound = false;
    for (const topic of topics) {
      if (selected.length >= count) break;
      const list = byTopic.get(topic);
      const item = list?.[round];
      if (item) {
        selected.push(item);
        pickedInRound = true;
      }
    }
    if (!pickedInRound) break;
    round++;
  }

  const ordered = secureShuffle(selected);
  const snapshot: PublicQuestionSnapshot[] = ordered.map((q, idx) => ({
    questionId: q.id,
    position: idx + 1,
    topic: q.topic,
    prompt: q.prompt,
    choices: secureShuffle(q.choices).map((c) => ({ id: c.id, text: c.text })),
  }));

  return {
    ok: true,
    snapshot,
    selectedIds: ordered.map((q) => q.id),
  };
}

export function classifyScore(unroundedPercent: number, passPercent: number): GradeResult["classification"] {
  if (unroundedPercent < passPercent) return "Did Not Pass";
  const offset = passPercent - 70;
  if (unroundedPercent >= Math.min(100, 95 + offset)) return "Gold Distinction";
  if (unroundedPercent >= Math.min(100, 85 + offset)) return "Distinction";
  if (unroundedPercent >= Math.min(100, 75 + offset)) return "First Class";
  return "Pass";
}

/**
 * Authoritative single-pass server grading.
 * Example with passPercent = 70, 25 questions:
 * - 17/25 = 68% -> FAIL
 * - 18/25 = 72% -> PASS
 */
export function gradeAttempt(params: {
  questions: readonly PrivateQuestion[];
  answers: Record<string, string | null | undefined>;
  passPercent: number;
}): GradeResult {
  const total = params.questions.length;
  let correctCount = 0;
  const topicMap = new Map<string, { total: number; correct: number; reviewLessonIds: Set<string> }>();

  for (const q of params.questions) {
    const entry = topicMap.get(q.topic) ?? { total: 0, correct: 0, reviewLessonIds: new Set() };
    entry.total++;
    const chosen = params.answers[q.id];
    if (chosen && chosen === q.correctId) {
      correctCount++;
      entry.correct++;
    } else if (q.lessonId) {
      entry.reviewLessonIds.add(q.lessonId);
    }
    topicMap.set(q.topic, entry);
  }

  const scorePercent = total > 0 ? (correctCount / total) * 100 : 0;
  const passed = scorePercent + 1e-9 >= params.passPercent;

  return {
    totalQuestions: total,
    correctCount,
    scorePercent: Number(scorePercent.toFixed(2)),
    passPercent: params.passPercent,
    passed,
    classification: classifyScore(scorePercent, params.passPercent),
    topicBreakdown: Array.from(topicMap.entries()).map(([topic, data]) => ({
      topic,
      total: data.total,
      correct: data.correct,
      percent: Number(((data.correct / Math.max(1, data.total)) * 100).toFixed(1)),
      reviewLessonIds: Array.from(data.reviewLessonIds),
    })),
  };
}

export function isAttemptExpired(expiresAtIso: string, serverNow: Date = new Date()): boolean {
  return serverNow.getTime() > new Date(expiresAtIso).getTime();
}

export function computeNextEligibleAttemptAt(submittedAt: Date, cooldownMinutes: number): Date {
  return new Date(submittedAt.getTime() + Math.max(0, cooldownMinutes) * 60_000);
}
