import { Hono } from 'hono'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse } from '../../lib/errors'
import * as servicesRepo from '../../db/services.repo'

const services = new Hono<{ Bindings: Bindings }>()

services.get('/', async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const list = await servicesRepo.listServices(supabase, true)
    return c.json({ services: list })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

services.get('/:slug', async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const service = await servicesRepo.getServiceBySlug(supabase, c.req.param('slug'))
    if (!service) return c.json({ error: 'Service not found', code: 'NOT_FOUND' }, 404)
    return c.json(service)
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default services
