import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { createServerClient } from '@supabase/ssr'
import type { AppVariables, Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse, AppError } from '../../lib/errors'
import { loginSchema } from '../../schemas/auth.schema'
import { productBodySchema, productListQuerySchema } from '../../schemas/product.schema'
import { inquiryListQuerySchema } from '../../schemas/inquiry.schema'
import { requireAdmin, getCookieHeader } from '../../middleware/auth'
import { rateLimit } from '../../middleware/rate-limit'
import { slugify } from '../../lib/utils'
import * as productsRepo from '../../db/products.repo'
import * as categoriesRepo from '../../db/categories.repo'
import * as servicesRepo from '../../db/services.repo'
import * as inquiriesRepo from '../../db/inquiries.repo'
import * as supplierRepo from '../../db/supplier-signups.repo'
import { resolveUniqueSlug, productPayloadFromBody } from '../../services/products.service'
import { z } from 'zod'

type AdminContext = { Bindings: Bindings; Variables: AppVariables }

const admin = new Hono<AdminContext>()

function authClient(c: { env: Bindings; req: { header: (n: string) => string | undefined }; header: (n: string, v: string, o?: { append?: boolean }) => void }) {
  const pending: string[] = []
  const supabase = createServerClient(c.env.SUPABASE_URL, c.env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        const header = getCookieHeader(c as never)
        if (!header) return []
        return header.split(';').map((part) => {
          const [name, ...rest] = part.trim().split('=')
          return { name, value: decodeURIComponent(rest.join('=')) }
        })
      },
      setAll(cookies: { name: string; value: string; options?: { maxAge?: number } }[]) {
        for (const { name, value, options } of cookies) {
          const parts = [`${name}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Lax']
          if (options?.maxAge != null) parts.push(`Max-Age=${options.maxAge}`)
          if (c.env.ENVIRONMENT === 'production' || c.env.ENVIRONMENT === 'staging') {
            parts.push('Secure')
          }
          pending.push(parts.join('; '))
        }
      },
    },
  })
  return { supabase, flush: () => pending.forEach((p) => c.header('Set-Cookie', p, { append: true })) }
}

admin.post('/login', rateLimit(5, 60_000), zValidator('json', loginSchema), async (c) => {
  try {
    const { email, password } = c.req.valid('json')
    const { supabase, flush } = authClient(c)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) {
      return c.json({ error: 'Invalid credentials', code: 'UNAUTHORIZED' }, 401)
    }

    const service = createServiceClient(c.env)
    const { data: profile } = await service
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle()

    if (!profile || (profile as { role: string }).role !== 'admin') {
      await supabase.auth.signOut()
      return c.json({ error: 'Forbidden', code: 'FORBIDDEN' }, 403)
    }

    flush()
    return c.json({
      success: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: (profile as { display_name?: string }).display_name ?? data.user.email,
      },
    })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.post('/logout', requireAdmin, async (c) => {
  const { supabase, flush } = authClient(c)
  await supabase.auth.signOut()
  flush()
  return c.json({ success: true })
})

admin.get('/verify', requireAdmin, async (c) => {
  const service = createServiceClient(c.env)
  const { data: profile } = await service
    .from('profiles')
    .select('id, role, display_name')
    .eq('id', c.get('userId')!)
    .single()
  return c.json({
    valid: true,
    user: {
      id: c.get('userId'),
      email: c.get('userEmail'),
      name: (profile as { display_name?: string })?.display_name,
    },
  })
})

admin.get('/products', requireAdmin, zValidator('query', productListQuerySchema), async (c) => {
  try {
    const q = c.req.valid('query')
    const supabase = createServiceClient(c.env)
    const result = await productsRepo.listProductsAdmin(supabase, {
      search: q.search,
      category: q.category,
      status: q.status,
      limit: q.limit,
      offset: q.offset,
    })
    return c.json({ products: result.products, total: result.total })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.post('/products', requireAdmin, zValidator('json', productBodySchema), async (c) => {
  try {
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    const slug = await resolveUniqueSlug(supabase, body.name)
    const result = await productsRepo.createProduct(
      supabase,
      productPayloadFromBody(body, slug)
    )
    return c.json({ success: true, id: result.id, slug: result.slug })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.put('/products/:id', requireAdmin, zValidator('json', productBodySchema), async (c) => {
  try {
    const id = parseInt(c.req.param('id') ?? '0', 10)
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    const slug = await resolveUniqueSlug(supabase, body.name, id)
    await productsRepo.updateProduct(supabase, id, productPayloadFromBody(body, slug))
    return c.json({ success: true, slug })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.delete('/products/:id', requireAdmin, async (c) => {
  try {
    await productsRepo.deleteProduct(createServiceClient(c.env), parseInt(c.req.param('id') ?? '0', 10))
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.get('/inquiries', requireAdmin, zValidator('query', inquiryListQuerySchema), async (c) => {
  try {
    const q = c.req.valid('query')
    const result = await inquiriesRepo.listInquiriesAdmin(createServiceClient(c.env), q)
    return c.json(result)
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

const statusSchema = z.object({ status: z.string() })

admin.put('/inquiries/:id/status', requireAdmin, zValidator('json', statusSchema), async (c) => {
  try {
    const { status } = c.req.valid('json')
    await inquiriesRepo.updateInquiryStatus(
      createServiceClient(c.env),
      parseInt(c.req.param('id') ?? '0', 10),
      status
    )
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.delete('/inquiries/:id', requireAdmin, async (c) => {
  try {
    await inquiriesRepo.deleteInquiry(createServiceClient(c.env), parseInt(c.req.param('id') ?? '0', 10))
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.get('/categories', requireAdmin, async (c) => {
  try {
    const categories = await categoriesRepo.listAllCategories(createServiceClient(c.env))
    return c.json({ categories })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

const categoryBodySchema = z.object({
  name: z.string().min(1),
  parent_id: z.coerce.number().optional().nullable(),
  icon: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  sort_order: z.coerce.number().optional(),
})

admin.post('/categories', requireAdmin, zValidator('json', categoryBodySchema), async (c) => {
  try {
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    let slug = slugify(body.name)
    if (await categoriesRepo.slugExists(supabase, slug)) slug = `${slug}-2`
    const result = await categoriesRepo.createCategory(supabase, {
      name: body.name,
      slug,
      parent_id: body.parent_id ?? null,
      icon: body.icon ?? null,
      description: body.description ?? null,
      sort_order: body.sort_order ?? 0,
    })
    return c.json({ success: true, id: result.id })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.put('/categories/:id', requireAdmin, zValidator('json', categoryBodySchema), async (c) => {
  try {
    const id = parseInt(c.req.param('id') ?? '0', 10)
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    let slug = slugify(body.name)
    if (await categoriesRepo.slugExists(supabase, slug, id)) slug = `${slug}-2`
    await categoriesRepo.updateCategory(supabase, id, {
      name: body.name,
      slug,
      parent_id: body.parent_id ?? null,
      icon: body.icon ?? null,
      description: body.description ?? null,
      sort_order: body.sort_order ?? 0,
    })
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.delete('/categories/:id', requireAdmin, async (c) => {
  try {
    await categoriesRepo.deleteCategory(createServiceClient(c.env), parseInt(c.req.param('id') ?? '0', 10))
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.get('/stats', requireAdmin, async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const [products, inquiries, newInquiries, services, categories, recent_inquiries] =
      await Promise.all([
        productsRepo.countProducts(supabase),
        inquiriesRepo.countInquiries(supabase),
        inquiriesRepo.countNewInquiries(supabase),
        servicesRepo.countServices(supabase),
        categoriesRepo.countCategories(supabase),
        inquiriesRepo.recentInquiries(supabase, 5),
      ])
    return c.json({
      stats: {
        products,
        inquiries,
        new_inquiries: newInquiries,
        services,
        categories,
      },
      recent_inquiries,
    })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

const serviceBodySchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  short_description: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  capabilities: z.union([z.array(z.string()), z.string()]).optional().nullable(),
  image_url: z.string().optional().nullable(),
  status: z.enum(['active', 'inactive']).optional(),
})

admin.get('/services', requireAdmin, async (c) => {
  try {
    const services = await servicesRepo.listServices(createServiceClient(c.env), false)
    return c.json({ services })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.post('/services', requireAdmin, zValidator('json', serviceBodySchema), async (c) => {
  try {
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    let slug = slugify(body.name)
    if (await servicesRepo.slugExists(supabase, slug)) slug = `${slug}-2`
    const caps = body.capabilities
    const result = await servicesRepo.createService(supabase, {
      name: body.name,
      slug,
      category: body.category,
      short_description: body.short_description ?? null,
      description: body.description ?? null,
      capabilities: Array.isArray(caps) ? caps : caps ? JSON.parse(String(caps)) : [],
      image_url: body.image_url ?? null,
      status: body.status ?? 'active',
    })
    return c.json({ success: true, id: result.id })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.put('/services/:id', requireAdmin, zValidator('json', serviceBodySchema), async (c) => {
  try {
    const id = parseInt(c.req.param('id') ?? '0', 10)
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    let slug = slugify(body.name)
    if (await servicesRepo.slugExists(supabase, slug, id)) slug = `${slug}-2`
    const caps = body.capabilities
    await servicesRepo.updateService(supabase, id, {
      name: body.name,
      slug,
      category: body.category,
      short_description: body.short_description ?? null,
      description: body.description ?? null,
      capabilities: Array.isArray(caps) ? caps : caps ? JSON.parse(String(caps)) : [],
      image_url: body.image_url ?? null,
      status: body.status ?? 'active',
    })
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.delete('/services/:id', requireAdmin, async (c) => {
  try {
    await servicesRepo.deleteService(createServiceClient(c.env), parseInt(c.req.param('id') ?? '0', 10))
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.get('/supplier-signups', requireAdmin, async (c) => {
  try {
    const status = c.req.query('status') || undefined
    const result = await supplierRepo.listSignupsAdmin(createServiceClient(c.env), status)
    return c.json(result)
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.put('/supplier-signups/:id/status', requireAdmin, zValidator('json', statusSchema), async (c) => {
  try {
    const { status } = c.req.valid('json')
    await supplierRepo.updateSignupStatus(
      createServiceClient(c.env),
      parseInt(c.req.param('id') ?? '0', 10),
      status
    )
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

admin.delete('/supplier-signups/:id', requireAdmin, async (c) => {
  try {
    await supplierRepo.deleteSignup(createServiceClient(c.env), parseInt(c.req.param('id') ?? '0', 10))
    return c.json({ success: true })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default admin
