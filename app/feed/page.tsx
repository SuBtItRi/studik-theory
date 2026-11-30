import Link from "next/link";
import { listFeedSections } from "@/lib/feed";

export default function FeedPage() {
  const sections = listFeedSections();

  return (
    <>
      <p>
        <Link href="/">← Студик</Link>
      </p>
      <h1 className="brand">Лента</h1>
      <p className="lead">
        Кино, игры для обычных ПК, кооператив и новости релизов — рядом с
        курсом, но не из глав.
      </p>

      {sections.map((section) => (
        <section key={section.id} className="section feed-section">
          <div className="section-head">
            <div>
              <h2>{section.title}</h2>
              <p>{section.subtitle}</p>
            </div>
          </div>
          <div className="list">
            {section.items.map((item) => (
              <article key={item.id} className="feed-card">
                <div className="kicker">{item.meta}</div>
                <strong>{item.title}</strong>
                <p className="muted">{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
