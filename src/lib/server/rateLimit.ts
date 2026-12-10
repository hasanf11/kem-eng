import 'server-only'

type Bucket = { count: number; reset: number }
const buckets = new Map<string, Bucket>()

/**
 * Fixed-window limiter per key, kept in memory on each server instance.
 * It stops bursts from a single client; Turnstile handles automated abuse.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const b = buckets.get(key)
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs })
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k)
    return { ok: true, remaining: limit - 1 }
  }
  b.count += 1
  return { ok: b.count <= limit, remaining: Math.max(0, limit - b.count), retryAfter: Math.ceil((b.reset - now) / 1000) }
}

export function clientIp(req: Request) {
  return (
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}
