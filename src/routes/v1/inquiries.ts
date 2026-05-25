import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse } from '../../lib/errors'
import { sendInquiryEmail } from '../../lib/utils'
import { createInquirySchema } from '../../schemas/inquiry.schema'
import * as inquiriesRepo from '../../db/inquiries.repo'
import * as productsRepo from '../../db/products.repo'
import * as servicesRepo from '../../db/services.repo'
import { rateLimit } from '../../middleware/rate-limit'

const inquiries = new Hono<{ Bindings: Bindings }>()

inquiries.post('/', rateLimit(10, 60_000), zValidator('json', createInquirySchema), async (c) => {
  try {
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)

    const result = await inquiriesRepo.createInquiry(supabase, {
      inquiry_type: body.inquiry_type,
      product_id: body.product_id ?? null,
      service_id: body.service_id ?? null,
      name: body.name.trim(),
      company: body.company?.trim() ?? null,
      email: body.email.trim().toLowerCase(),
      phone: body.phone?.trim() ?? null,
      message: body.message.trim(),
    })

    let productName: string | undefined
    let serviceName: string | undefined
    if (body.product_id) {
      const p = await productsRepo.getProductById(supabase, body.product_id)
      productName = p?.name
    }
    if (body.service_id) {
      const s = await servicesRepo.getServiceById(supabase, body.service_id)
      serviceName = s?.name
    }

    if (c.env.EMAIL_API_KEY && c.env.ADMIN_EMAIL) {
      await sendInquiryEmail(c.env.EMAIL_API_KEY, c.env.ADMIN_EMAIL, {
        name: body.name,
        company: body.company,
        email: body.email,
        phone: body.phone,
        message: body.message,
        productName,
        serviceName,
        inquiryType: body.inquiry_type,
      })
    }

    return c.json({
      success: true,
      id: result.id,
      message: 'Your inquiry has been submitted. We will get back to you shortly.',
    })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default inquiries
