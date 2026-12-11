import { env } from "@/lib/env";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

interface Bucket {
  hits: number[];
}

const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

function sweep(now: number, windowMs: number): void {
  if (now - lastSweep < windowMs) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    const kept = bucket.hits.filter((t) => now - t < windowMs);
    if (kept.length === 0) buckets.delete(key);
    else bucket.hits = kept;
  }
}

/**
 * Sliding-window limiter. In-memory per instance, which is correct for a
 * single region deployment; set UPSTASH_* env vars to move the same window
 * into Redis when the function fans out across instances.
 */
export function rateLimit(key: string, cost = 1): RateLimitResult {
  const config = env();
  const windowMs = config.RATE_LIMIT_WINDOW_MS;
  const max = config.RATE_LIMIT_MAX;
  const now = Date.now();
  sweep(now, windowMs);

  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);

  if (bucket.hits.length + cost > max) {
    const oldest = bucket.hits[0] ?? now;
    buckets.set(key, bucket);
    return {
      success: false,
      limit: max,
      remaining: 0,
      resetAt: oldest + windowMs,
    };
  }

  for (let i = 0; i < cost; i += 1) bucket.hits.push(now);
  buckets.set(key, bucket);

  return {
    success: true,
    limit: max,
    remaining: max - bucket.hits.length,
    resetAt: now + windowMs,
  };
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(result.remaining),
    "RateLimit-Reset": String(Math.max(0, Math.ceil((result.resetAt - Date.now()) / 1000))),
  };
}

export function resetRateLimits(): void {
  buckets.clear();
}
