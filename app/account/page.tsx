import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listChapters } from "@/lib/chapters";
import { getProgressMap, progressLabel } from "@/lib/progress";
import { LogoutButton } from "./LogoutButton";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const chapters = listChapters();
  const progress = await getProgressMap(user.id);
  const read = Object.values(progress).filter((p) => p.read_at).length;
  const passed = Object.values(progress).filter((p) => p.test_passed).length;
  const pct = Math.round(
    ((read + passed) / (chapters.length * 2)) * 100,
  );

  return (
    <>
      <p>
        <Link href="/">← Студик</Link>
      </p>
      <h1 className="brand">Аккаунт</h1>
      <p className="lead">{user.email}</p>
      <div className="panel" style={{ padding: 18 }}>
        <strong>Прогресс</strong>
        <div className="progress-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="muted">
          Прочитано {read}/{chapters.length} · тестов сдано {passed}/
          {chapters.length}
        </p>
      </div>
      <div className="list" style={{ marginTop: 16 }}>
        {chapters.map((ch) => (
          <div key={ch.id} className="chapter-card">
            <div className="kicker">Глава {Number(ch.id)}</div>
            <strong>{ch.short}</strong>
            <div className="status">{progressLabel(progress[ch.id])}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 18 }}>
        <LogoutButton />
      </div>
    </>
  );
}
