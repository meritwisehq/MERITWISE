"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CourseDTO } from "@/lib/data/catalogue-source";

interface BankQuestion {
  id: string;
  topic: string;
  difficulty: string;
  prompt: string;
  choices: Array<{ id: string; text: string }>;
  approved: boolean;
}

export function AssessmentBankStudio({ courses }: { courses: CourseDTO[] }) {
  const versionedCourses = courses.filter((c) => Boolean(c.publishedVersionId));
  const [selectedCv, setSelectedCv] = useState(versionedCourses[0]?.publishedVersionId ?? "");
  const [questions, setQuestions] = useState<BankQuestion[]>([]);
  const [loading, setLoading] = useState(false);

  const [topic, setTopic] = useState("Core Concepts");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [prompt, setPrompt] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctId, setCorrectId] = useState<"A" | "B" | "C" | "D">("A");
  const [explanation, setExplanation] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadQuestions = async (cvId: string) => {
    if (!cvId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/questions?courseVersionId=${encodeURIComponent(cvId)}`);
      const json = (await res.json()) as { ok: boolean; data?: BankQuestion[] };
      if (json.ok && Array.isArray(json.data)) setQuestions(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadQuestions(selectedCv);
  }, [selectedCv]);

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseVersionId: selectedCv,
        topic,
        difficulty,
        prompt,
        choices: [
          { id: "A", text: optA },
          { id: "B", text: optB },
          { id: "C", text: optC },
          { id: "D", text: optD },
        ],
        correctId,
        explanation,
        approved: true,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
    if (!res.ok || !json.ok) {
      setStatusMsg(json.error?.message ?? "Failed to save question.");
      return;
    }
    setPrompt("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setExplanation("");
    setStatusMsg("Question added with private server-side answer key.");
    void loadQuestions(selectedCv);
  };

  const remove = async (id: string) => {
    const res = await fetch("/api/admin/questions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">Assessment Question Bank</h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
            Answer keys live strictly in <code>mw_private.question_keys</code> and never reach learner browsers.
          </p>
        </div>
        <select
          value={selectedCv}
          onChange={(e) => setSelectedCv(e.target.value)}
          className="min-h-[42px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14px]"
        >
          {versionedCourses.length === 0 ? (
            <option value="">No published course versions yet</option>
          ) : (
            versionedCourses.map((c) => (
              <option key={c.id} value={c.publishedVersionId ?? ""}>
                {c.title}
              </option>
            ))
          )}
        </select>
      </div>

      {selectedCv && (
        <form onSubmit={addQuestion} className="mw-surface rounded-[20px] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic"
              className="min-h-[42px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as "beginner" | "intermediate" | "advanced")}
              className="min-h-[42px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <select
              value={correctId}
              onChange={(e) => setCorrectId(e.target.value as "A" | "B" | "C" | "D")}
              className="min-h-[42px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
            >
              <option value="A">Correct: Option A</option>
              <option value="B">Correct: Option B</option>
              <option value="C">Correct: Option C</option>
              <option value="D">Correct: Option D</option>
            </select>
          </div>

          <textarea
            required
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Question prompt…"
            className="w-full p-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="min-h-[40px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]" />
            <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="min-h-[40px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]" />
            <input required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="min-h-[40px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]" />
            <input required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="min-h-[40px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]" />
          </div>

          <input
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Private explanation (optional — stored server-side only)"
            className="w-full min-h-[40px] px-3.5 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />

          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add question
            </button>
            {statusMsg && <span className="text-[13px] text-[var(--mw-ink-muted)]">{statusMsg}</span>}
          </div>
        </form>
      )}

      <div className="space-y-3">
        <p className="text-[13px] text-[var(--mw-ink-subtle)] tabular">
          {loading ? "Loading…" : `${questions.length} ${questions.length === 1 ? "question" : "questions"} in bank`}
        </p>
        {questions.map((q) => (
          <div key={q.id} className="mw-surface rounded-[16px] p-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[12px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {q.topic} · {q.difficulty}
              </p>
              <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">{q.prompt}</p>
            </div>
            <button
              type="button"
              onClick={() => void remove(q.id)}
              aria-label="Delete question"
              className="p-2 rounded-full text-[var(--mw-ink-subtle)] hover:text-[var(--mw-danger)]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
