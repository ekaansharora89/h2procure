import { Hono } from 'hono'
import { Bindings } from '../types'

const supplierSignup = new Hono<{ Bindings: Bindings }>()

// POST /api/supplier-signup  — public, no auth required
supplierSignup.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const {
      company_name,
      email,
      rep_name,
      phone,
      website,
      product_description,
      product_categories,  // array
      annual_turnover,
      gst_number,
      city,
      state,
      message,
    } = body

    // ── Validation ────────────────────────────────────────────────
    if (!company_name?.trim()) return c.json({ error: 'Company name is required' }, 400)
    if (!rep_name?.trim())     return c.json({ error: 'Representative name is required' }, 400)
    if (!email?.trim())        return c.json({ error: 'Email address is required' }, 400)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return c.json({ error: 'Invalid email address' }, 400)
    if (!product_description?.trim() || product_description.trim().length < 20)
      return c.json({ error: 'Product description must be at least 20 characters' }, 400)

    // ── Duplicate guard (same company + email) ────────────────────
    const existing = await c.env.DB.prepare(
      'SELECT id FROM supplier_signups WHERE email = ? AND company_name = ?'
    ).bind(email.trim().toLowerCase(), company_name.trim()).first()
    if (existing) {
      return c.json({ error: 'A signup from this company email already exists. We will be in touch soon.' }, 409)
    }

    // ── Insert ────────────────────────────────────────────────────
    const result = await c.env.DB.prepare(`
      INSERT INTO supplier_signups
        (company_name, email, rep_name, phone, website,
         product_description, product_categories, annual_turnover,
         gst_number, city, state, message)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    `).bind(
      company_name.trim(),
      email.trim().toLowerCase(),
      rep_name.trim(),
      phone?.trim()               || null,
      website?.trim()             || null,
      product_description.trim(),
      Array.isArray(product_categories) ? JSON.stringify(product_categories) : null,
      annual_turnover?.trim()     || null,
      gst_number?.trim()          || null,
      city?.trim()                || null,
      state?.trim()               || null,
      message?.trim()             || null
    ).run()

    return c.json({
      success: true,
      id: result.meta.last_row_id,
      message: 'Thank you! Your supplier application has been received. Our team will review it and contact you within 2 business days.'
    })
  } catch (e) {
    return c.json({ error: 'Failed to submit application', details: String(e) }, 500)
  }
})

export default supplierSignup
