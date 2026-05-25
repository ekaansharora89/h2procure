import type { Context, Next } from 'hono'
import { createServerClient } from '@supabase/ssr'
import type { AppVariables, Bindings } from '../types'
import { createServiceClient } from '../lib/supabase'
import { isAdmin } from '../db/profiles.repo'
import { AppError } from '../lib/errors'

type AppContext = Context<{ Bindings: Bindings; Variables: AppVariables }>

type PageContext = Context<{ Bindings: Bindings }>

export function getCookieHeader(c: Context): string {
  return c.req.header('Cookie') ?? ''
}

/** Attach Supabase client that reads/writes auth cookies on the response. */
export function supabaseAuthMiddleware() {
  return async (c: AppContext, next: Next) => {
    const pendingCookies: string[] = []

    const supabase = createServerClient(c.env.SUPABASE_URL, c.env.SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          const header = getCookieHeader(c)
          if (!header) return []
          return header.split(';').map((part) => {
            const [name, ...rest] = part.trim().split('=')
            return { name, value: rest.join('=') }
          })
        },
        setAll(cookies: { name: string; value: string; options?: { maxAge?: number } }[]) {
          for (const { name, value, options } of cookies) {
            const parts = [`${name}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax']
            if (options?.maxAge) parts.push(`Max-Age=${options.maxAge}`)
            if (c.env.ENVIRONMENT === 'production') parts.push('Secure')
            pendingCookies.push(parts.join('; '))
          }
        },
      },
    })

    c.set('supabase' as keyof AppVariables, supabase as never)
    await next()

    for (const cookie of pendingCookies) {
      c.header('Set-Cookie', cookie, { append: true })
    }
  }
}

export async function requireAdmin(c: AppContext, next: Next) {
  const supabase = (c as unknown as { get: (k: string) => ReturnType<typeof createServerClient> }).get?.('supabase')
  if (!supabase) {
    const client = createServerClient(c.env.SUPABASE_URL, c.env.SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          const header = getCookieHeader(c)
          if (!header) return []
          return header.split(';').map((part) => {
            const [name, ...rest] = part.trim().split('=')
            return { name, value: decodeURIComponent(rest.join('=')) }
          })
        },
        setAll() {},
      },
    })
    const { data: { user }, error } = await client.auth.getUser()
    if (error || !user) throw new AppError('Unauthorized', 401, 'UNAUTHORIZED')

    const service = createServiceClient(c.env)
    if (!(await isAdmin(service, user.id))) {
      throw new AppError('Forbidden', 403, 'FORBIDDEN')
    }
    c.set('userId', user.id)
    c.set('userEmail', user.email ?? '')
    return next()
  }

  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) throw new AppError('Unauthorized', 401, 'UNAUTHORIZED')

  const service = createServiceClient(c.env)
  if (!(await isAdmin(service, user.id))) {
    throw new AppError('Forbidden', 403, 'FORBIDDEN')
  }

  c.set('userId', user.id)
  c.set('userEmail', user.email ?? '')
  await next()
}

export async function getSessionUser(c: PageContext | AppContext): Promise<{ id: string; email: string } | null> {
  const client = createServerClient(c.env.SUPABASE_URL, c.env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        const header = getCookieHeader(c)
        if (!header) return []
        return header.split(';').map((part) => {
          const [name, ...rest] = part.trim().split('=')
          return { name, value: decodeURIComponent(rest.join('=')) }
        })
      },
      setAll() {},
    },
  })
  const { data: { user } } = await client.auth.getUser()
  if (!user) return null
  const service = createServiceClient(c.env)
  if (!(await isAdmin(service, user.id))) return null
  return { id: user.id, email: user.email ?? '' }
}
