"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

const GREETING =
  "Привет! Я помощник по главам теории. Спроси про MDA, баланс, питч или метрики — отвечу только по курсу 💛";

export function AiChat({ authenticated }: { authenticated: boolean }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(
    authenticated
      ? GREETING
      : "Войди в аккаунт курса, чтобы задать вопрос ИИ-помощнику.",
  );
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!authenticated) return;
    if (!question.trim() || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (res.status === 401) {
        setAnswer(data.error || "Нужен вход в аккаунт.");
        return;
      }
      setAnswer(data.answer || data.error || "Не удалось ответить.");
    } catch {
      setAnswer("Сеть недоступна. Попробуй ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-box">
      <div className="chat-msg">{answer}</div>
      {authenticated ? (
        <form className="chat-form" onSubmit={onSubmit}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Спроси про главу..."
            aria-label="Вопрос ИИ"
          />
          <button type="submit" disabled={loading} aria-label="Отправить">
            {loading ? "…" : "→"}
          </button>
        </form>
      ) : (
        <Link href="/login" className="btn">
          Войти, чтобы спросить
        </Link>
      )}
    </div>
  );
}
