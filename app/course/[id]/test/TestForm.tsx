"use client";

import { useMemo, useState } from "react";

type Q = { id: string; question: string; options: string[] };

export function TestForm({
  chapterId,
  questions,
  passScore,
  canSave,
}: {
  chapterId: string;
  questions: Q[];
  passScore: number;
  canSave: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const allAnswered = useMemo(
    () => questions.every((q) => answers[q.id] !== undefined),
    [answers, questions],
  );

  async function submit() {
    if (!allAnswered || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/progress/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, answers }),
      });
      const data = (await res.json()) as {
        score: number;
        passed: boolean;
        error?: string;
      };
      if (data.error) throw new Error(data.error);
      setResult({ score: data.score, passed: data.passed });
    } catch (e) {
      setResult(null);
      alert(e instanceof Error ? e.message : "Ошибка отправки");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack" style={{ marginTop: 18 }}>
      {questions.map((q, idx) => (
        <article key={q.id} className="panel" style={{ padding: 16 }}>
          <strong>
            {idx + 1}. {q.question}
          </strong>
          <div className="stack" style={{ marginTop: 12 }}>
            {q.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                className={`test-option${answers[q.id] === i ? " selected" : ""}`}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
              >
                {opt}
              </button>
            ))}
          </div>
        </article>
      ))}
      <button
        type="button"
        className="btn"
        disabled={!allAnswered || saving}
        onClick={submit}
      >
        {saving ? "Проверяю…" : "Сдать тест"}
      </button>
      {result ? (
        <p className={result.passed ? "success" : "error"}>
          Результат: {result.score}% · порог {passScore}% ·{" "}
          {result.passed ? "сдан" : "не сдан"}
          {!canSave ? " · войди, чтобы сохранить" : ""}
        </p>
      ) : null}
    </div>
  );
}
