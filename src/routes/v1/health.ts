import { Hono } from 'hono'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'

const health = new Hono<{ Bindings: Bindings }>()

health.get('/', async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const { error } = await supabase.from('categories').select('id').limit(1)
    if (error) return c.json({ status: 'error', database: 'unreachable' }, 503)
    return c.json({ status: 'ok', database: 'connected', version: 'v1' })
  } catch {
    return c.json({ status: 'error', database: 'unreachable' }, 503)
  }
})

export default health
