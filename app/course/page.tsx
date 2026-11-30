import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { listChapters } from "@/lib/chapters";
import { getProgressMap, progressLabel } from "@/lib/progress";

export default async function CoursePage() {
  const user = await getCurrentUser();
  const chapters = listChapters();
  const progress = user ? await getProgressMap(user.id) : {};
  const readCount = Object.values(progress).filter((p) => p.read_at).length;
  const pct = Math.round((readCount / chapters.length) * 100);

  return (
    <>
      <p>
        <Link href="/">← Студик</Link>
      </p>
      <h1 className="brand">Курс</h1>
      <p className="lead">
        Читай главы в исходной формулировке. Для сохранения прогресса нужен
        вход.
      </p>
      {user ? (
        <>
          <div className="progress-bar" aria-label="Прогресс чтения">
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="muted">
            Прочитано {readCount} из {chapters.length} ({pct}%)
          </p>
        </>
      ) : null}
      <div className="list" style={{ marginTop: 18 }}>
        {chapters.map((ch) => (
          <article key={ch.id} className="chapter-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div className="kicker">Глава {Number(ch.id)}</div>
              <div className="status">{progressLabel(progress[ch.id])}</div>
            </div>
            <strong>{ch.title}</strong>
            <div className="row-actions">
              <Link href={`/course/${ch.id}`} className="btn">
                Читать
              </Link>
              <Link href={`/course/${ch.id}/test`} className="btn ghost">
                Тест
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
