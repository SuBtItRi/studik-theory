import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getChapterMeta } from "@/lib/chapters";
import { markRead } from "@/lib/progress";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json()) as { chapterId?: string };
  const id = body.chapterId || "";
  if (!getChapterMeta(id)) {
    return NextResponse.json({ error: "unknown chapter" }, { status: 400 });
  }
  await markRead(user.id, id);
  return NextResponse.json({ ok: true });
}
