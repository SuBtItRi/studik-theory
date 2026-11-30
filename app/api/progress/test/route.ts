import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getChapterMeta } from "@/lib/chapters";
import { saveTestResult } from "@/lib/progress";

type TestFile = {
  passScore: number;
  questions: { id: string; answer: number }[];
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      chapterId?: string;
      answers?: Record<string, number>;
    };
    const chapterId = body.chapterId || "";
    if (!getChapterMeta(chapterId)) {
      return NextResponse.json({ error: "unknown chapter" }, { status: 400 });
    }
    const raw = await readFile(
      path.join(process.cwd(), "content/tests", `${chapterId}.json`),
      "utf8",
    );
    const test = JSON.parse(raw) as TestFile;
    const answers = body.answers || {};
    let correct = 0;
    for (const q of test.questions) {
      if (answers[q.id] === q.answer) correct += 1;
    }
    const score = Math.round((correct / test.questions.length) * 100);
    const passed = score >= test.passScore;
    const user = await getCurrentUser();
    if (user) await saveTestResult(user.id, chapterId, score, passed);
    return NextResponse.json({ score, passed, saved: Boolean(user) });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка теста" },
      { status: 400 },
    );
  }
}
