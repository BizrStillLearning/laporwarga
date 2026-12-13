// shortcut: penyimpanan in-memory per instance serverless; tiap instance Vercel punya hitungan sendiri.
// Upgrade ke Upstash Redis / tabel Postgres bila butuh batas global yang ketat.
const buckets = new Map<string, number[]>();

export type RateLimitResult = { ok: boolean; retryAfterSeconds: number };

/** Sliding window: maksimal `limit` percobaan per `windowMs` untuk satu `key`. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    buckets.set(key, recent);
    return { ok: false, retryAfterSeconds: Math.ceil((recent[0] + windowMs - now) / 1000) };
  }
  recent.push(now);
  buckets.set(key, recent);

  // Cegah Map tumbuh tanpa batas: buang key yang sudah kosong sesekali.
  if (buckets.size > 10_000) {
    for (const [k, times] of buckets) {
      if (times.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return { ok: true, retryAfterSeconds: 0 };
}

export const LOGIN_LIMIT = { limit: 5, windowMs: 60_000 } as const;

/** IP klien dari header proxy Vercel. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}
