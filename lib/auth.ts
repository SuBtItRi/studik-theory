import { cookies } from "next/headers";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { sql } from "./db";

const SESSION_COOKIE = "studik_session";
const SESSION_DAYS = 30;

export class AuthConfigError extends Error {
  constructor(message = "SESSION_SECRET is not configured") {
    super(message);
    this.name = "AuthConfigError";
  }
}

/** Fail closed: no shipped default secret. */
export function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) throw new AuthConfigError();
  return secret;
}

export function hashToken(token: string): string {
  return createHash("sha256")
    .update(token + sessionSecret())
    .digest("hex");
}

export async function registerUser(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@") || password.length < 6) {
    throw new Error("Некорректный email или короткий пароль");
  }
  const existing = await sql<{ id: number }>(
    "SELECT id FROM users WHERE email = $1",
    [normalized],
  );
  if (existing.length) throw new Error("Этот email уже зарегистрирован");
  const password_hash = await bcrypt.hash(password, 10);
  const rows = await sql<{ id: number }>(
    "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id",
    [normalized, password_hash],
  );
  return rows[0].id;
}

export async function verifyUser(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  const rows = await sql<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [normalized],
  );
  if (!rows.length) return null;
  const ok = await bcrypt.compare(password, rows[0].password_hash);
  return ok ? rows[0].id : null;
}

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const id = hashToken(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await sql(
    "INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)",
    [id, userId, expires.toISOString()],
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
  return token;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await sql("DELETE FROM sessions WHERE id = $1", [hashToken(token)]);
    } catch (e) {
      if (!(e instanceof AuthConfigError)) throw e;
    }
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export type SessionUser = { id: number; email: string };

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    sessionSecret();
  } catch {
    // Without SESSION_SECRET, refuse to treat anyone as logged in.
    return null;
  }
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = hashToken(token);
  const rows = await sql<{ id: number; email: string; expires_at: string }>(
    `SELECT u.id, u.email, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = $1`,
    [id],
  );
  if (!rows.length) return null;
  if (new Date(rows[0].expires_at).getTime() < Date.now()) {
    await sql("DELETE FROM sessions WHERE id = $1", [id]);
    return null;
  }
  return { id: rows[0].id, email: rows[0].email };
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}
