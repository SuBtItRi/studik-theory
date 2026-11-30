import { NextResponse } from "next/server";
import { AuthConfigError, createSession, verifyUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const id = await verifyUser(body.email || "", body.password || "");
    if (!id) {
      return NextResponse.json(
        { error: "Неверный email или пароль" },
        { status: 401 },
      );
    }
    await createSession(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof AuthConfigError) {
      return NextResponse.json(
        { error: "Сервер не настроен: нужен SESSION_SECRET" },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ошибка входа" },
      { status: 400 },
    );
  }
}
