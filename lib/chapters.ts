import { readFile } from "node:fs/promises";
import path from "node:path";
import index from "@/content/chapters/index.json";

export type ChapterMeta = {
  id: string;
  title: string;
  short: string;
  file: string;
};

export function listChapters(): ChapterMeta[] {
  return index as ChapterMeta[];
}

export function getChapterMeta(id: string): ChapterMeta | undefined {
  return listChapters().find((c) => c.id === id);
}

export async function getChapterHtml(id: string): Promise<string | null> {
  if (!getChapterMeta(id)) return null;
  try {
    return await readFile(
      path.join(process.cwd(), "content/chapters", id, "content.html"),
      "utf8",
    );
  } catch {
    return null;
  }
}

export async function getChapterText(id: string): Promise<string | null> {
  if (!getChapterMeta(id)) return null;
  try {
    return await readFile(
      path.join(process.cwd(), "content/chapters", id, "content.txt"),
      "utf8",
    );
  } catch {
    return null;
  }
}

export async function loadCorpus(): Promise<{ id: string; title: string; text: string }[]> {
  const out = [];
  for (const ch of listChapters()) {
    const text = await getChapterText(ch.id);
    if (text) out.push({ id: ch.id, title: ch.title, text });
  }
  return out;
}
