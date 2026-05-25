import { cors } from 'hono/cors'
import type { Bindings } from '../types'

export function corsMiddleware() {
  return cors({
    origin: (origin, c) => {
      const env = c.env as Bindings
      const allowed = (env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
        .split(',')
        .map((s) => s.trim())
      if (!origin || allowed.includes(origin) || env.ENVIRONMENT === 'development') {
        return origin ?? allowed[0]
      }
      return allowed[0]
    },
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
}
