import { Hono } from 'hono'
import { Bindings } from '../types'
import { parseJSON } from '../lib/utils'

const products = new Hono<{ Bindings: Bindings }>()

// GET /api/products - List products with optional filters
products.get('/', async (c) => {
  const { category, subcategory, search, featured, limit = '20', offset = '0' } = c.req.query()
  
  let query = `
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           sc.name as subcategory_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN categories sc ON p.subcategory_id = sc.id
    WHERE p.status = 'active'
  `
  const params: (string | number)[] = []

  if (category) {
    query += ` AND c.slug = ?`
    params.push(category)
  }
  if (subcategory) {
    query += ` AND sc.slug = ?`
    params.push(subcategory)
  }
  if (search) {
    query += ` AND (p.name LIKE ? OR p.short_description LIKE ?)`
    params.push(`%${search}%`, `%${search}%`)
  }
  if (featured === '1') {
    query += ` AND p.featured = 1`
  }

  query += ` ORDER BY p.featured DESC, p.created_at DESC LIMIT ? OFFSET ?`
  params.push(parseInt(limit), parseInt(offset))

  try {
    const stmt = c.env.DB.prepare(query)
    const result = await stmt.bind(...params).all()
    
    // Count query
    let countQuery = `SELECT COUNT(*) as total FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN categories sc ON p.subcategory_id = sc.id
      WHERE p.status = 'active'`
    const countParams: (string | number)[] = []
    if (category) { countQuery += ` AND c.slug = ?`; countParams.push(category) }
    if (subcategory) { countQuery += ` AND sc.slug = ?`; countParams.push(subcategory) }
    if (search) { countQuery += ` AND (p.name LIKE ? OR p.short_description LIKE ?)`; countParams.push(`%${search}%`, `%${search}%`) }
    if (featured === '1') { countQuery += ` AND p.featured = 1` }

    const countResult = await c.env.DB.prepare(countQuery).bind(...countParams).first<{ total: number }>()
    
    return c.json({
      products: result.results,
      total: countResult?.total || 0,
      limit: parseInt(limit),
      offset: parseInt(offset)
    })
  } catch (e) {
    return c.json({ error: 'Failed to fetch products', details: String(e) }, 500)
  }
})

// GET /api/products/:slug - Get single product by slug
products.get('/:slug', async (c) => {
  const slug = c.req.param('slug')
  try {
    const product = await c.env.DB.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug,
             sc.name as subcategory_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN categories sc ON p.subcategory_id = sc.id
      WHERE p.slug = ? AND p.status = 'active'
    `).bind(slug).first()
    
    if (!product) return c.json({ error: 'Product not found' }, 404)
    return c.json(product)
  } catch (e) {
    return c.json({ error: 'Failed to fetch product', details: String(e) }, 500)
  }
})

export default products
