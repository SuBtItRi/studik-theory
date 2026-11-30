import { sql } from "./db";

export type ChapterProgress = {
  chapter_id: string;
  read_at: string | null;
  test_score: number | null;
  test_passed: boolean | null;
  test_at: string | null;
};

export async function getProgressMap(
  userId: number,
): Promise<Record<string, ChapterProgress>> {
  const rows = await sql<ChapterProgress>(
    `SELECT chapter_id, read_at, test_score, test_passed, test_at
     FROM chapter_progress WHERE user_id = $1`,
    [userId],
  );
  const map: Record<string, ChapterProgress> = {};
  for (const row of rows) map[row.chapter_id] = row;
  return map;
}

export async function markRead(userId: number, chapterId: string) {
  await sql(
    `INSERT INTO chapter_progress (user_id, chapter_id, read_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (user_id, chapter_id)
     DO UPDATE SET read_at = COALESCE(chapter_progress.read_at, EXCLUDED.read_at)`,
    [userId, chapterId],
  );
}

export async function saveTestResult(
  userId: number,
  chapterId: string,
  score: number,
  passed: boolean,
) {
  await sql(
    `INSERT INTO chapter_progress (user_id, chapter_id, test_score, test_passed, test_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (user_id, chapter_id)
     DO UPDATE SET
       test_score = EXCLUDED.test_score,
       test_passed = EXCLUDED.test_passed,
       test_at = EXCLUDED.test_at`,
    [userId, chapterId, score, passed],
  );
}

export function progressLabel(p?: ChapterProgress): string {
  if (!p) return "не начато";
  if (p.test_passed) return "тест сдан";
  if (p.read_at) return "прочитано";
  if (p.test_at) return "тест не сдан";
  return "не начато";
}
