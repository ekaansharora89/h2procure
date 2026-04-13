import { Hono } from 'hono'
import { Bindings } from '../types'

const services = new Hono<{ Bindings: Bindings }>()

// GET /api/services - List services
services.get('/', async (c) => {
  try {
    const result = await c.env.DB.prepare(
      `SELECT * FROM services WHERE status = 'active' ORDER BY category, name`
    ).all()
    return c.json({ services: result.results })
  } catch (e) {
    return c.json({ error: 'Failed to fetch services', details: String(e) }, 500)
  }
})

// GET /api/services/:slug - Get single service
services.get('/:slug', async (c) => {
  const slug = c.req.param('slug')
  try {
    const service = await c.env.DB.prepare(
      `SELECT * FROM services WHERE slug = ? AND status = 'active'`
    ).bind(slug).first()
    if (!service) return c.json({ error: 'Service not found' }, 404)
    return c.json(service)
  } catch (e) {
    return c.json({ error: 'Failed to fetch service', details: String(e) }, 500)
  }
})

export default services
