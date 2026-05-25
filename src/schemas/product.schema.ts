import { z } from 'zod'

export const productListQuerySchema = z.object({
  category: z.string().optional(),
  subcategory: z.string().optional(),
  search: z.string().max(200).optional(),
  featured: z.enum(['0', '1']).optional(),
  status: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})

export const productBodySchema = z.object({
  name: z.string().min(1).max(300),
  category_id: z.coerce.number().int().positive(),
  subcategory_id: z.coerce.number().int().positive().optional().nullable(),
  short_description: z.string().max(500).optional().nullable(),
  description: z.string().max(50000).optional().nullable(),
  specifications: z.union([z.record(z.string()), z.string()]).optional().nullable(),
  image_urls: z.union([z.array(z.string()), z.string()]).optional().nullable(),
  pdf_url: z.string().url().optional().nullable().or(z.literal('')),
  featured: z.boolean().optional(),
  status: z.enum(['active', 'inactive', 'draft']).optional(),
})
