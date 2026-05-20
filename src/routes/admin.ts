import { Hono } from 'hono'
import { Bindings } from '../types'
import { verifyPassword, hashPassword, slugify } from '../lib/utils'

const admin = new Hono<{ Bindings: Bindings }>()

// Simple session store using KV-like approach via D1
// In production, use Cloudflare KV

// Auth middleware for admin routes
const requireAuth = async (c: any, next: any) => {
  const sessionToken = c.req.header('X-Admin-Token') || 
    c.req.raw.headers.get('cookie')?.match(/admin_token=([^;]+)/)?.[1]
  
  if (!sessionToken) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  // Validate session token (simple approach - check against stored token)
  const session = await c.env.DB.prepare(
    'SELECT * FROM admin_sessions WHERE token = ? AND expires_at > datetime("now")'
  ).bind(sessionToken).first()

  if (!session) {
    return c.json({ error: 'Invalid or expired session' }, 401)
  }
  
  c.set('admin_id', (session as any).admin_id)
  await next()
}

// POST /api/admin/login
admin.post('/login', async (c) => {
  try {
    const { username, password } = await c.req.json()
    if (!username || !password) {
      return c.json({ error: 'Username and password required' }, 400)
    }

    const user = await c.env.DB.prepare(
      'SELECT * FROM admin_users WHERE username = ?'
    ).bind(username).first<{ id: number; username: string; password_hash: string; name: string; email: string }>()

    if (!user) {
      return c.json({ error: 'Invalid credentials' }, 401)
    }

    const valid = await verifyPassword(password, user.password_hash)
    if (!valid) {
      return c.json({ error: 'Invalid credentials' }, 401)
    }

    // Create session
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0')).join('')
    
    // Ensure sessions table exists
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS admin_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        admin_id INTEGER NOT NULL,
        token TEXT NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `).run()

    await c.env.DB.prepare(`
      INSERT INTO admin_sessions (admin_id, token, expires_at) 
      VALUES (?, ?, datetime('now', '+24 hours'))
    `).bind(user.id, token).run()

    return c.json({ 
      success: true, 
      token,
      user: { id: user.id, username: user.username, name: user.name, email: user.email }
    })
  } catch (e) {
    return c.json({ error: 'Login failed', details: String(e) }, 500)
  }
})

// POST /api/admin/logout
admin.post('/logout', requireAuth, async (c) => {
  const sessionToken = c.req.header('X-Admin-Token') || 
    c.req.raw.headers.get('cookie')?.match(/admin_token=([^;]+)/)?.[1]
  if (sessionToken) {
    await c.env.DB.prepare('DELETE FROM admin_sessions WHERE token = ?').bind(sessionToken).run()
  }
  return c.json({ success: true })
})

// GET /api/admin/verify - Verify session
admin.get('/verify', requireAuth, async (c) => {
  const adminId = c.get('admin_id')
  const user = await c.env.DB.prepare(
    'SELECT id, username, name, email FROM admin_users WHERE id = ?'
  ).bind(adminId).first()
  return c.json({ valid: true, user })
})

// --- PRODUCTS MANAGEMENT ---

// GET /api/admin/products
admin.get('/products', requireAuth, async (c) => {
  try {
    const { search, category, status, limit = '20', offset = '0' } = c.req.query()
    let query = `SELECT p.*, c.name as category_name FROM products p 
                 LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1`
    const params: (string | number)[] = []

    if (search) { query += ` AND (p.name LIKE ? OR p.short_description LIKE ?)`; params.push(`%${search}%`, `%${search}%`) }
    if (category) { query += ` AND c.slug = ?`; params.push(category) }
    if (status) { query += ` AND p.status = ?`; params.push(status) }

    query += ` ORDER BY p.created_at DESC LIMIT ? OFFSET ?`
    params.push(parseInt(limit), parseInt(offset))

    const result = await c.env.DB.prepare(query).bind(...params).all()
    const count = await c.env.DB.prepare(
      `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1`
    ).first<{ total: number }>()

    return c.json({ products: result.results, total: count?.total || 0 })
  } catch (e) {
    return c.json({ error: 'Failed', details: String(e) }, 500)
  }
})

// POST /api/admin/products - Create product
admin.post('/products', requireAuth, async (c) => {
  try {
    const body = await c.req.json()
    const { name, category_id, subcategory_id, short_description, description, 
            specifications, image_urls, pdf_url, featured, status } = body

    if (!name || !category_id) return c.json({ error: 'Name and category required' }, 400)

    const slug = slugify(name)
    const result = await c.env.DB.prepare(`
      INSERT INTO products (name, slug, category_id, subcategory_id, short_description, description,
                           specifications, image_urls, pdf_url, featured, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      name, slug, category_id, subcategory_id || null, short_description || null,
      description || null, 
      typeof specifications === 'object' ? JSON.stringify(specifications) : specifications || null,
      Array.isArray(image_urls) ? JSON.stringify(image_urls) : image_urls || null,
      pdf_url || null, featured ? 1 : 0, status || 'active'
    ).run()

    return c.json({ success: true, id: result.meta.last_row_id, slug })
  } catch (e) {
    return c.json({ error: 'Failed to create product', details: String(e) }, 500)
  }
})

// PUT /api/admin/products/:id - Update product
admin.put('/products/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { name, category_id, subcategory_id, short_description, description,
            specifications, image_urls, pdf_url, featured, status } = body

    const slug = slugify(name)
    await c.env.DB.prepare(`
      UPDATE products SET name=?, slug=?, category_id=?, subcategory_id=?, short_description=?,
      description=?, specifications=?, image_urls=?, pdf_url=?, featured=?, status=?,
      updated_at=datetime('now')
      WHERE id=?
    `).bind(
      name, slug, category_id, subcategory_id || null, short_description || null,
      description || null,
      typeof specifications === 'object' ? JSON.stringify(specifications) : specifications || null,
      Array.isArray(image_urls) ? JSON.stringify(image_urls) : image_urls || null,
      pdf_url || null, featured ? 1 : 0, status || 'active', id
    ).run()

    return c.json({ success: true, slug })
  } catch (e) {
    return c.json({ error: 'Failed to update product', details: String(e) }, 500)
  }
})

// DELETE /api/admin/products/:id
admin.delete('/products/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to delete product', details: String(e) }, 500)
  }
})

// --- INQUIRIES MANAGEMENT ---

// GET /api/admin/inquiries
admin.get('/inquiries', requireAuth, async (c) => {
  try {
    const { status, type, limit = '50', offset = '0' } = c.req.query()
    let query = `
      SELECT i.*, p.name as product_name, s.name as service_name
      FROM inquiries i
      LEFT JOIN products p ON i.product_id = p.id
      LEFT JOIN services s ON i.service_id = s.id
      WHERE 1=1
    `
    const params: (string | number)[] = []

    if (status) { query += ` AND i.status = ?`; params.push(status) }
    if (type) { query += ` AND i.inquiry_type = ?`; params.push(type) }

    query += ` ORDER BY i.created_at DESC LIMIT ? OFFSET ?`
    params.push(parseInt(limit), parseInt(offset))

    const result = await c.env.DB.prepare(query).bind(...params).all()
    const count = await c.env.DB.prepare('SELECT COUNT(*) as total FROM inquiries').first<{ total: number }>()
    const newCount = await c.env.DB.prepare('SELECT COUNT(*) as total FROM inquiries WHERE status = "new"').first<{ total: number }>()

    return c.json({ 
      inquiries: result.results, 
      total: count?.total || 0,
      new_count: newCount?.total || 0
    })
  } catch (e) {
    return c.json({ error: 'Failed to fetch inquiries', details: String(e) }, 500)
  }
})

// PUT /api/admin/inquiries/:id/status
admin.put('/inquiries/:id/status', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    const { status } = await c.req.json()
    await c.env.DB.prepare('UPDATE inquiries SET status = ? WHERE id = ?').bind(status, id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to update inquiry', details: String(e) }, 500)
  }
})

// DELETE /api/admin/inquiries/:id
admin.delete('/inquiries/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to delete inquiry', details: String(e) }, 500)
  }
})

// --- CATEGORIES MANAGEMENT ---

// GET /api/admin/categories
admin.get('/categories', requireAuth, async (c) => {
  try {
    const result = await c.env.DB.prepare(
      'SELECT * FROM categories ORDER BY parent_id NULLS FIRST, sort_order ASC'
    ).all()
    return c.json({ categories: result.results })
  } catch (e) {
    return c.json({ error: 'Failed to fetch categories', details: String(e) }, 500)
  }
})

// POST /api/admin/categories
admin.post('/categories', requireAuth, async (c) => {
  try {
    const { name, parent_id, icon, description, sort_order } = await c.req.json()
    if (!name) return c.json({ error: 'Name required' }, 400)
    const slug = slugify(name)
    const result = await c.env.DB.prepare(`
      INSERT INTO categories (name, slug, parent_id, icon, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(name, slug, parent_id || null, icon || null, description || null, sort_order || 0).run()
    return c.json({ success: true, id: result.meta.last_row_id })
  } catch (e) {
    return c.json({ error: 'Failed to create category', details: String(e) }, 500)
  }
})

// PUT /api/admin/categories/:id
admin.put('/categories/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    const { name, parent_id, icon, description, sort_order } = await c.req.json()
    const slug = slugify(name)
    await c.env.DB.prepare(`
      UPDATE categories SET name=?, slug=?, parent_id=?, icon=?, description=?, sort_order=?
      WHERE id=?
    `).bind(name, slug, parent_id || null, icon || null, description || null, sort_order || 0, id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to update category', details: String(e) }, 500)
  }
})

// DELETE /api/admin/categories/:id
admin.delete('/categories/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to delete category', details: String(e) }, 500)
  }
})

// --- STATS ---
admin.get('/stats', requireAuth, async (c) => {
  try {
    const [products, inquiries, newInquiries, services, categories] = await Promise.all([
      c.env.DB.prepare('SELECT COUNT(*) as total FROM products').first<{ total: number }>(),
      c.env.DB.prepare('SELECT COUNT(*) as total FROM inquiries').first<{ total: number }>(),
      c.env.DB.prepare('SELECT COUNT(*) as total FROM inquiries WHERE status = "new"').first<{ total: number }>(),
      c.env.DB.prepare('SELECT COUNT(*) as total FROM services').first<{ total: number }>(),
      c.env.DB.prepare('SELECT COUNT(*) as total FROM categories').first<{ total: number }>(),
    ])

    const recentInquiries = await c.env.DB.prepare(`
      SELECT i.*, p.name as product_name FROM inquiries i
      LEFT JOIN products p ON i.product_id = p.id
      ORDER BY i.created_at DESC LIMIT 5
    `).all()

    return c.json({
      stats: {
        products: products?.total || 0,
        inquiries: inquiries?.total || 0,
        new_inquiries: newInquiries?.total || 0,
        services: services?.total || 0,
        categories: categories?.total || 0
      },
      recent_inquiries: recentInquiries.results
    })
  } catch (e) {
    return c.json({ error: 'Failed to fetch stats', details: String(e) }, 500)
  }
})

// --- SERVICES MANAGEMENT ---
admin.get('/services', requireAuth, async (c) => {
  try {
    const result = await c.env.DB.prepare('SELECT * FROM services ORDER BY category, name').all()
    return c.json({ services: result.results })
  } catch (e) {
    return c.json({ error: 'Failed', details: String(e) }, 500)
  }
})

admin.post('/services', requireAuth, async (c) => {
  try {
    const body = await c.req.json()
    const { name, category, short_description, description, capabilities, image_url, status } = body
    if (!name || !category) return c.json({ error: 'Name and category required' }, 400)
    const slug = slugify(name)
    const result = await c.env.DB.prepare(`
      INSERT INTO services (name, slug, category, short_description, description, capabilities, image_url, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      name, slug, category, short_description || null, description || null,
      Array.isArray(capabilities) ? JSON.stringify(capabilities) : capabilities || null,
      image_url || null, status || 'active'
    ).run()
    return c.json({ success: true, id: result.meta.last_row_id })
  } catch (e) {
    return c.json({ error: 'Failed', details: String(e) }, 500)
  }
})

admin.put('/services/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { name, category, short_description, description, capabilities, image_url, status } = body
    const slug = slugify(name)
    await c.env.DB.prepare(`
      UPDATE services SET name=?, slug=?, category=?, short_description=?, description=?,
      capabilities=?, image_url=?, status=?, updated_at=datetime('now') WHERE id=?
    `).bind(
      name, slug, category, short_description || null, description || null,
      Array.isArray(capabilities) ? JSON.stringify(capabilities) : capabilities || null,
      image_url || null, status || 'active', id
    ).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed', details: String(e) }, 500)
  }
})

admin.delete('/services/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM services WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed', details: String(e) }, 500)
  }
})

// ─── Supplier Signups ────────────────────────────────────────────────────────

// GET /api/admin/supplier-signups
admin.get('/supplier-signups', requireAuth, async (c) => {
  try {
    const status = c.req.query('status') || ''
    const query = status
      ? 'SELECT * FROM supplier_signups WHERE status = ? ORDER BY created_at DESC LIMIT 200'
      : 'SELECT * FROM supplier_signups ORDER BY created_at DESC LIMIT 200'
    const result = await c.env.DB.prepare(query)
      .bind(...(status ? [status] : [])).all()
    const total = await c.env.DB.prepare('SELECT COUNT(*) as total FROM supplier_signups').first<{ total: number }>()
    const newCount = await c.env.DB.prepare('SELECT COUNT(*) as total FROM supplier_signups WHERE status = "new"').first<{ total: number }>()
    return c.json({
      signups: result.results,
      total: total?.total || 0,
      new_count: newCount?.total || 0,
    })
  } catch (e) {
    return c.json({ error: 'Failed to fetch supplier signups', details: String(e) }, 500)
  }
})

// PUT /api/admin/supplier-signups/:id/status
admin.put('/supplier-signups/:id/status', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    const { status } = await c.req.json()
    await c.env.DB.prepare('UPDATE supplier_signups SET status = ? WHERE id = ?').bind(status, id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to update status', details: String(e) }, 500)
  }
})

// DELETE /api/admin/supplier-signups/:id
admin.delete('/supplier-signups/:id', requireAuth, async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM supplier_signups WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: 'Failed to delete', details: String(e) }, 500)
  }
})

export default admin
