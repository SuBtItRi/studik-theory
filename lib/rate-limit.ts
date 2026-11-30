type Bucket = { count: number; resetAt: number };

const aiBuckets = new Map<number, Bucket>();

const AI_WINDOW_MS = 60_000;
const AI_MAX_REQUESTS = 20;
export const AI_MAX_QUESTION_CHARS = 800;

export function takeAiQuota(
  userId: number,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const current = aiBuckets.get(userId);
  if (!current || current.resetAt <= now) {
    aiBuckets.set(userId, { count: 1, resetAt: now + AI_WINDOW_MS });
    return { ok: true };
  }
  if (current.count >= AI_MAX_REQUESTS) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { ok: true };
}
