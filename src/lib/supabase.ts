import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { createServerClient, parseCookieHeader } from '@supabase/ssr'
import type { Bindings } from '../types'

export function createServiceClient(env: Bindings): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export function createAnonClient(env: Bindings): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** User-scoped client from request cookies (SSR + admin API). */
export function createRequestClient(
  env: Bindings,
  cookieHeader: string | null,
  setCookie: (name: string, value: string, options: string) => void
): SupabaseClient {
  return createServerClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(cookieHeader ?? '').map((c) => ({
          name: c.name,
          value: c.value ?? '',
        }))
      },
      setAll(cookiesToSet: { name: string; value: string; options?: string }[]) {
        for (const { name, value, options } of cookiesToSet) {
          setCookie(name, value, options ?? '')
        }
      },
    },
  })
}

export function getSupabase(c: { env: Bindings }): SupabaseClient {
  return createServiceClient(c.env)
}
