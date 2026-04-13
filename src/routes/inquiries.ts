import { Hono } from 'hono'
import { Bindings } from '../types'
import { sendInquiryEmail } from '../lib/utils'

const inquiries = new Hono<{ Bindings: Bindings }>()

// POST /api/inquiries - Submit a new inquiry
inquiries.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const { name, company, email, phone, message, product_id, service_id, inquiry_type = 'general' } = body

    // Validation
    if (!name || !email || !message) {
      return c.json({ error: 'Name, email, and message are required' }, 400)
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return c.json({ error: 'Invalid email address' }, 400)
    }
    if (message.length < 10) {
      return c.json({ error: 'Message must be at least 10 characters' }, 400)
    }

    // Insert inquiry
    const result = await c.env.DB.prepare(`
      INSERT INTO inquiries (inquiry_type, product_id, service_id, name, company, email, phone, message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      inquiry_type,
      product_id || null,
      service_id || null,
      name.trim(),
      company?.trim() || null,
      email.trim().toLowerCase(),
      phone?.trim() || null,
      message.trim()
    ).run()

    // Fetch related product/service name for email
    let productName: string | undefined
    let serviceName: string | undefined
    
    if (product_id) {
      const prod = await c.env.DB.prepare('SELECT name FROM products WHERE id = ?')
        .bind(product_id).first<{ name: string }>()
      productName = prod?.name
    }
    if (service_id) {
      const svc = await c.env.DB.prepare('SELECT name FROM services WHERE id = ?')
        .bind(service_id).first<{ name: string }>()
      serviceName = svc?.name
    }

    // Send email notification
    if (c.env.EMAIL_API_KEY && c.env.ADMIN_EMAIL) {
      await sendInquiryEmail(c.env.EMAIL_API_KEY, c.env.ADMIN_EMAIL, {
        name, company, email, phone, message,
        productName, serviceName,
        inquiryType: inquiry_type
      })
    }

    return c.json({ 
      success: true, 
      id: result.meta.last_row_id,
      message: 'Your inquiry has been submitted. We will get back to you shortly.'
    })
  } catch (e) {
    return c.json({ error: 'Failed to submit inquiry', details: String(e) }, 500)
  }
})

export default inquiries
