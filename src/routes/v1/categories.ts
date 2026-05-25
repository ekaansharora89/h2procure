import { Hono } from 'hono'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse } from '../../lib/errors'
import * as categoriesRepo from '../../db/categories.repo'

const categories = new Hono<{ Bindings: Bindings }>()

categories.get('/', async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const [parentCategories, subcategories] = await Promise.all([
      categoriesRepo.listParentCategoriesWithCounts(supabase),
      categoriesRepo.listSubcategoriesWithCounts(supabase),
    ])
    return c.json({ categories: parentCategories, subcategories })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

categories.get('/:slug', async (c) => {
  try {
    const supabase = createServiceClient(c.env)
    const result = await categoriesRepo.getCategoryBySlug(supabase, c.req.param('slug'))
    if (!result) return c.json({ error: 'Category not found', code: 'NOT_FOUND' }, 404)
    return c.json(result)
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default categories
