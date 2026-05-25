import { z } from 'zod'

export const supplierSignupSchema = z.object({
  company_name: z.string().min(1).max(300),
  email: z.string().email().max(254),
  rep_name: z.string().min(1).max(200),
  phone: z.string().max(50).optional(),
  website: z.string().url().max(500).optional().or(z.literal('')),
  product_description: z.string().min(20).max(10000),
  product_categories: z.array(z.string()).optional(),
  annual_turnover: z.string().max(100).optional(),
  gst_number: z.string().max(50).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  message: z.string().max(5000).optional(),
})
