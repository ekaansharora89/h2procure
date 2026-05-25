import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import type { Bindings } from '../../types'
import { createServiceClient } from '../../lib/supabase'
import { errorResponse, AppError } from '../../lib/errors'
import { supplierSignupSchema } from '../../schemas/supplier.schema'
import * as supplierRepo from '../../db/supplier-signups.repo'
import { rateLimit } from '../../middleware/rate-limit'

const supplierSignup = new Hono<{ Bindings: Bindings }>()

supplierSignup.post('/', rateLimit(5, 60_000), zValidator('json', supplierSignupSchema), async (c) => {
  try {
    const body = c.req.valid('json')
    const supabase = createServiceClient(c.env)
    const email = body.email.trim().toLowerCase()
    const company = body.company_name.trim()

    if (await supplierRepo.findDuplicate(supabase, email, company)) {
      throw new AppError(
        'A signup from this company email already exists. We will be in touch soon.',
        409,
        'DUPLICATE'
      )
    }

    const result = await supplierRepo.createSignup(supabase, {
      company_name: company,
      email,
      rep_name: body.rep_name.trim(),
      phone: body.phone?.trim() ?? null,
      website: body.website?.trim() || null,
      product_description: body.product_description.trim(),
      product_categories: body.product_categories ?? [],
      annual_turnover: body.annual_turnover?.trim() ?? null,
      gst_number: body.gst_number?.trim() ?? null,
      city: body.city?.trim() ?? null,
      state: body.state?.trim() ?? null,
      message: body.message?.trim() ?? null,
    })

    return c.json({
      success: true,
      id: result.id,
      message:
        'Thank you! Your supplier application has been received. Our team will review it and contact you within 2 business days.',
    })
  } catch (e) {
    const { status, body } = errorResponse(e, c.env)
    return c.json(body, status as 500)
  }
})

export default supplierSignup
