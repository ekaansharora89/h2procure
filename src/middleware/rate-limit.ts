import type { Context, Next } from 'hono'

const buckets = new Map<string, { count: number; reset: number }>()

function checkLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now()
  const entry = buckets.get(key)
  if (!entry || now > entry.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs })
    return true
  }
  if (entry.count >= max) return false
  entry.count++
  return true
}

export function rateLimit(max: number, windowMs: number) {
  return async (c: Context, next: Next) => {
    const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-forwarded-for') ?? 'local'
    const path = new URL(c.req.url).pathname
    const key = `${ip}:${path}`
    if (!checkLimit(key, max, windowMs)) {
      return c.json({ error: 'Too many requests', code: 'RATE_LIMITED' }, 429)
    }
    await next()
  }
}
