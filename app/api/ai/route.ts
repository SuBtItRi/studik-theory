import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { answerFromCorpus } from "@/lib/ai";
import { AI_MAX_QUESTION_CHARS, takeAiQuota } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Войди в аккаунт, чтобы спросить ИИ" },
        { status: 401 },
      );
    }

    const quota = takeAiQuota(user.id);
    if (!quota.ok) {
      return NextResponse.json(
        { error: "Слишком много запросов. Подожди немного." },
        {
          status: 429,
          headers: { "Retry-After": String(quota.retryAfterSec) },
        },
      );
    }

    const body = (await req.json()) as { question?: string };
    const question = (body.question || "").trim();
    if (!question) {
      return NextResponse.json(
        { error: "Напиши вопрос по главам курса" },
        { status: 400 },
      );
    }
    if (question.length > AI_MAX_QUESTION_CHARS) {
      return NextResponse.json(
        {
          error: `Вопрос слишком длинный (макс. ${AI_MAX_QUESTION_CHARS} символов)`,
        },
        { status: 400 },
      );
    }

    const answer = await answerFromCorpus(question);
    return NextResponse.json({ answer });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка ИИ" },
      { status: 500 },
    );
  }
}
