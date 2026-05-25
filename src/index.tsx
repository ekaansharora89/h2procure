import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'
import { corsMiddleware } from './middleware/cors'
import { globalErrorHandler } from './middleware/error'
import { registerPageRoutes } from './pages/register'
import v1 from './routes/v1/index'
import type { AppVariables, Bindings } from './types'

const app = new Hono<{ Bindings: Bindings; Variables: AppVariables }>()

app.onError(globalErrorHandler)
app.use('*', corsMiddleware())
// @ts-expect-error cloudflare-pages static helper
app.use('/static/*', serveStatic({ root: './' }))
// @ts-expect-error cloudflare-pages static helper
app.use('/images/*', serveStatic({ root: './public' }))
app.use('*', renderer)

// API v1
app.route('/api/v1', v1)

// Legacy API redirects (backward compatibility)
app.all('/api/products/*', (c) => {
  const url = new URL(c.req.url)
  url.pathname = url.pathname.replace('/api/products', '/api/v1/products')
  return c.redirect(url.toString(), 307)
})
app.all('/api/products', (c) => c.redirect('/api/v1/products' + (new URL(c.req.url)).search, 307))
app.all('/api/categories/*', (c) => {
  const url = new URL(c.req.url)
  url.pathname = url.pathname.replace('/api/categories', '/api/v1/categories')
  return c.redirect(url.toString(), 307)
})
app.all('/api/categories', (c) => c.redirect('/api/v1/categories' + (new URL(c.req.url)).search, 307))
app.all('/api/services/*', (c) => {
  const url = new URL(c.req.url)
  url.pathname = url.pathname.replace('/api/services', '/api/v1/services')
  return c.redirect(url.toString(), 307)
})
app.all('/api/services', (c) => c.redirect('/api/v1/services' + (new URL(c.req.url)).search, 307))
app.all('/api/inquiries', (c) => {
  if (c.req.method === 'POST') return app.fetch(new Request(new URL('/api/v1/inquiries', c.req.url), c.req.raw))
  return c.redirect('/api/v1/inquiries', 307)
})
app.all('/api/admin/*', async (c) => {
  const url = new URL(c.req.url)
  url.pathname = url.pathname.replace('/api/admin', '/api/v1/admin')
  return app.fetch(new Request(url.toString(), c.req.raw))
})
app.all('/api/supplier-signup', async (c) => {
  if (c.req.method === 'POST') {
    return app.fetch(new Request(new URL('/api/v1/supplier-signup', c.req.url), c.req.raw))
  }
  return c.redirect('/api/v1/supplier-signup', 307)
})

registerPageRoutes(app)

export default app
