import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse } from '../../lib/errors'
import { productListQuerySchema } from '../../schemas/product.schema'
import * as productsRepo from '../../db/products.repo'

const products = new Hono<{ Bindings: Bindings }>()

products.get('/', zValidator('query', productListQuerySchema), async (c) => {
  try {
    const q = c.req.valid('query')
    const supabase = createServiceClient(c.env)
    const result = await productsRepo.listProducts(supabase, {
      category: q.category,
      subcategory: q.subcategory,
      search: q.search,
      featured: q.featured === '1',
      limit: q.limit,
      offset: q.offset,
    })
    return c.json({
      products: result.products,
      total: result.total,
      limit: q.limit,
      offset: q.offset,
    })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

products.get('/:slug', async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const product = await productsRepo.getProductBySlug(supabase, c.req.param('slug'))
    if (!product) return c.json({ error: 'Product not found', code: 'NOT_FOUND' }, 404)
    return c.json(product)
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default products
