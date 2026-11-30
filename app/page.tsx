import Link from "next/link";
import { AiChat } from "@/components/AiChat";
import { getCurrentUser } from "@/lib/auth";
import { listChapters } from "@/lib/chapters";
import { feedPreviewItems, listFeedSections } from "@/lib/feed";
import { getProgressMap, progressLabel } from "@/lib/progress";

export default async function HomePage() {
  const user = await getCurrentUser();
  const chapters = listChapters();
  const progress = user ? await getProgressMap(user.id) : {};
  const feedPreview = feedPreviewItems(4);
  const feedLabels = listFeedSections()
    .map((s) => s.title)
    .join(" · ");

  return (
    <>
      <section className="hero-card">
        <h1 className="brand">Студик</h1>
        <p className="lead">Теория для студиков · ИИ-помощник по главам</p>
        <AiChat authenticated={Boolean(user)} />
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Курс</h2>
            <p>Главы 1–9 · исходный текст</p>
          </div>
          <Link href="/course" className="btn ghost">
            все
          </Link>
        </div>
        <div className="carousel">
          {chapters.map((ch) => (
            <Link
              key={ch.id}
              href={`/course/${ch.id}`}
              className="chapter-card"
            >
              <div className="kicker">Глава {Number(ch.id)}</div>
              <strong>{ch.short}</strong>
              <div className="status">{progressLabel(progress[ch.id])}</div>
            </Link>
          ))}
        </div>
      </section>

      <div className="cta-bar">
        <div>
          <strong>Продолжить обучение</strong>
          <p className="muted">
            {user
              ? `Ты вошёл как ${user.email}`
              : "Войди, чтобы сохранять «прочитано» и результаты тестов"}
          </p>
        </div>
        <Link href={user ? "/account" : "/login"} className="btn">
          {user ? "Аккаунт" : "Войти"}
        </Link>
      </div>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Лента</h2>
            <p>{feedLabels}</p>
          </div>
          <Link href="/feed" className="btn ghost">
            открыть
          </Link>
        </div>
        <div className="feed-grid">
          {feedPreview.map((item, i) => (
            <article
              key={item.id}
              className={`feed-card${i === 0 ? " tall" : ""}`}
            >
              <div className="kicker">{item.meta}</div>
              <strong>{item.title}</strong>
              <p className="muted">{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
