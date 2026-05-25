import type { SupabaseClient } from '@supabase/supabase-js'
import { slugify } from '../lib/utils'
import * as productsRepo from '../db/products.repo'

export async function resolveUniqueSlug(
  supabase: SupabaseClient,
  name: string,
  excludeId?: number
): Promise<string> {
  const base = slugify(name)
  if (!(await productsRepo.slugExists(supabase, base, excludeId))) return base
  let n = 2
  while (await productsRepo.slugExists(supabase, `${base}-${n}`, excludeId)) n++
  return `${base}-${n}`
}

export function productPayloadFromBody(body: Record<string, unknown>, slug: string) {
  const specs = body.specifications
  const images = body.image_urls
  return {
    name: body.name,
    slug,
    category_id: body.category_id,
    subcategory_id: body.subcategory_id ?? null,
    short_description: body.short_description ?? null,
    description: body.description ?? null,
    specifications:
      typeof specs === 'object' && specs !== null ? specs : specs ? JSON.parse(String(specs)) : {},
    image_urls: Array.isArray(images) ? images : images ? JSON.parse(String(images)) : [],
    pdf_url: body.pdf_url ?? null,
    featured: !!body.featured,
    status: body.status ?? 'active',
  }
}

export { productsRepo }
