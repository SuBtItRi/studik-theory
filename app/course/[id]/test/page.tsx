import Link from "next/link";
import { notFound } from "next/navigation";
import { getChapterMeta } from "@/lib/chapters";
import { getCurrentUser } from "@/lib/auth";
import { TestForm } from "./TestForm";
import { readFile } from "node:fs/promises";
import path from "node:path";

type TestFile = {
  chapterId: string;
  passScore: number;
  questions: {
    id: string;
    question: string;
    options: string[];
    answer: number;
  }[];
};

async function loadTest(id: string): Promise<TestFile | null> {
  try {
    const raw = await readFile(
      path.join(process.cwd(), "content/tests", `${id}.json`),
      "utf8",
    );
    return JSON.parse(raw) as TestFile;
  } catch {
    return null;
  }
}

export default async function TestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meta = getChapterMeta(id);
  const test = await loadTest(id);
  if (!meta || !test) notFound();
  const user = await getCurrentUser();

  return (
    <>
      <p>
        <Link href={`/course/${id}`}>← К главе</Link>
      </p>
      <h1 className="brand" style={{ fontSize: "1.45rem" }}>
        Тест · глава {Number(id)}
      </h1>
      <p className="lead">{meta.short}</p>
      {!user ? (
        <p className="muted">
          Можно пройти как гость, но результат сохранится только после{" "}
          <Link href="/login">входа</Link>.
        </p>
      ) : null}
      <TestForm
        chapterId={id}
        passScore={test.passScore}
        questions={test.questions.map(({ id, question, options }) => ({
          id,
          question,
          options,
        }))}
        canSave={Boolean(user)}
      />
    </>
  );
}
