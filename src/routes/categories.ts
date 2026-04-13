import { Hono } from 'hono'
import { Bindings } from '../types'

const categories = new Hono<{ Bindings: Bindings }>()

// GET /api/categories - Get all categories (with product counts)
categories.get('/', async (c) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT c.*, 
        COUNT(DISTINCT p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
      WHERE c.parent_id IS NULL
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `).all()
    
    // Get subcategories
    const subs = await c.env.DB.prepare(`
      SELECT c.*, COUNT(DISTINCT p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
      WHERE c.parent_id IS NOT NULL
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `).all()

    return c.json({
      categories: result.results,
      subcategories: subs.results
    })
  } catch (e) {
    return c.json({ error: 'Failed to fetch categories', details: String(e) }, 500)
  }
})

// GET /api/categories/:slug - Get single category
categories.get('/:slug', async (c) => {
  const slug = c.req.param('slug')
  try {
    const category = await c.env.DB.prepare(
      'SELECT * FROM categories WHERE slug = ?'
    ).bind(slug).first()
    
    if (!category) return c.json({ error: 'Category not found' }, 404)

    const subcategories = await c.env.DB.prepare(
      'SELECT * FROM categories WHERE parent_id = ? ORDER BY sort_order ASC'
    ).bind((category as any).id).all()

    return c.json({ category, subcategories: subcategories.results })
  } catch (e) {
    return c.json({ error: 'Failed to fetch category', details: String(e) }, 500)
  }
})

export default categories
