import Link from "next/link";
import { notFound } from "next/navigation";
import { ReadObserver } from "@/components/ReadObserver";
import { getCurrentUser } from "@/lib/auth";
import { getChapterHtml, getChapterMeta } from "@/lib/chapters";

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meta = getChapterMeta(id);
  if (!meta) notFound();
  const html = await getChapterHtml(id);
  if (!html) notFound();
  const user = await getCurrentUser();

  return (
    <>
      <p>
        <Link href="/course">← Курс</Link>
      </p>
      <h1 className="brand" style={{ fontSize: "1.55rem" }}>
        {meta.title}
      </h1>
      <p className="muted">Исходный текст главы · без перефразирования</p>
      <article
        className="article panel"
        style={{ marginTop: 16 }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <ReadObserver chapterId={id} enabled={Boolean(user)} />
      <div className="row-actions" style={{ marginTop: 16 }}>
        <Link href={`/course/${id}/test`} className="btn">
          Пройти тест
        </Link>
        {!user ? (
          <Link href="/login" className="btn ghost">
            Войти, чтобы сохранить «прочитано»
          </Link>
        ) : null}
      </div>
    </>
  );
}
