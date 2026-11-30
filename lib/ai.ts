import { loadCorpus } from "./chapters";

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

function scoreChunk(queryTokens: string[], chunk: string): number {
  const bag = new Set(tokenize(chunk));
  let score = 0;
  for (const t of queryTokens) if (bag.has(t)) score += 1;
  return score;
}

function pickSnippets(
  text: string,
  query: string,
  max = 3,
): string[] {
  const tokens = tokenize(query);
  const paras = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 40);
  const ranked = paras
    .map((p) => ({ p, s: scoreChunk(tokens, p) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, max)
    .map((x) => x.p.slice(0, 600));
  return ranked;
}

export async function answerFromCorpus(question: string): Promise<string> {
  const q = question.trim();
  if (!q) return "Напиши вопрос по главам курса 🙂";

  const corpus = await loadCorpus();
  const tokens = tokenize(q);
  const chapterScores = corpus
    .map((c) => ({
      ...c,
      s: scoreChunk(tokens, c.text),
      snippets: pickSnippets(c.text, q),
    }))
    .filter((c) => c.s > 0 || c.snippets.length)
    .sort((a, b) => b.s - a.s || b.snippets.length - a.snippets.length);

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey && chapterScores.length) {
    const context = chapterScores
      .slice(0, 3)
      .map(
        (c) =>
          `### Глава ${c.id}. ${c.title}\n` +
          (c.snippets.length ? c.snippets.join("\n\n") : c.text.slice(0, 1200)),
      )
      .join("\n\n");
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.4,
          messages: [
            {
              role: "system",
              content:
                "Ты милый помощник по курсу теории геймдизайна «Студик». Отвечай только по приведённым фрагментам глав. Не выдумывай материал вне корпуса. Если ответа нет в тексте — честно скажи. Цитируй формулировки близко к исходнику. Отвечай по-русски, поддерживающе.",
            },
            {
              role: "user",
              content: `Контекст глав:\n${context}\n\nВопрос студента: ${q}`,
            },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // fall through to local retrieval
    }
  }

  if (!chapterScores.length) {
    return "Похоже, вопрос вне курса. Спроси про MDA, баланс, питч, ГДД, тесты, ТЗ или метрики — я отвечаю только по главам 1–9.";
  }

  const top = chapterScores[0];
  const bits = top.snippets.length
    ? top.snippets.map((s) => `«${s.replace(/\s+/g, " ").trim()}»`).join("\n\n")
    : `«${top.text.slice(0, 500).replace(/\s+/g, " ").trim()}…»`;

  return (
    `Нашла это в главе ${Number(top.id)} «${top.title}»:\n\n${bits}\n\n` +
    (openaiKey
      ? ""
      : "(Локальный поиск по тексту глав. Для живого ИИ добавь OPENAI_API_KEY в секреты приложения.)")
  ).trim();
}
