import { z } from 'zod'

export const createInquirySchema = z.object({
  name: z.string().min(1).max(200),
  company: z.string().max(200).optional(),
  email: z.string().email().max(254),
  phone: z.string().max(50).optional(),
  message: z.string().min(10).max(10000),
  product_id: z.coerce.number().int().positive().optional().nullable(),
  service_id: z.coerce.number().int().positive().optional().nullable(),
  inquiry_type: z.enum(['product', 'service', 'general']).default('general'),
})

export const inquiryListQuerySchema = z.object({
  status: z.string().optional(),
  type: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
})
