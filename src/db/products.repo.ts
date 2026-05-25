import type { SupabaseClient } from '@supabase/supabase-js'
import type { Category, Product } from '../types'
import * as categoriesRepo from './categories.repo'

export type ProductListFilters = {
  category?: string
  subcategory?: string
  search?: string
  featured?: boolean
  status?: string
  limit?: number
  offset?: number
}

function enrichProduct(p: Product, catMap: Map<number, Category>): Product {
  const cat = catMap.get(p.category_id)
  const sub = p.subcategory_id ? catMap.get(p.subcategory_id) : undefined
  return {
    ...p,
    category_name: cat?.name,
    category_slug: cat?.slug,
    subcategory_name: sub?.name,
  }
}

export async function listProducts(
  supabase: SupabaseClient,
  filters: ProductListFilters = {}
): Promise<{ products: Product[]; total: number }> {
  const limit = Math.min(filters.limit ?? 20, 100)
  const offset = filters.offset ?? 0
  const catMap = await categoriesRepo.getCategoriesMap(supabase)

  let categoryId: number | undefined
  let subcategoryId: number | undefined

  if (filters.category) {
    const c = [...catMap.values()].find((x) => x.slug === filters.category)
    categoryId = c?.id
  }
  if (filters.subcategory) {
    const s = [...catMap.values()].find((x) => x.slug === filters.subcategory)
    subcategoryId = s?.id
  }

  let query = supabase.from('products').select('*', { count: 'exact' })

  const status = filters.status ?? 'active'
  query = query.eq('status', status)

  if (filters.featured) query = query.eq('featured', true)
  if (filters.search) {
    query = query.or(
      `name.ilike.%${filters.search}%,short_description.ilike.%${filters.search}%`
    )
  }
  if (categoryId) query = query.eq('category_id', categoryId)
  if (subcategoryId) query = query.eq('subcategory_id', subcategoryId)

  const { data, error, count } = await query
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error

  return {
    products: (data ?? []).map((r) => enrichProduct(r as Product, catMap)),
    total: count ?? 0,
  }
}

export async function listProductsAdmin(
  supabase: SupabaseClient,
  filters: ProductListFilters = {}
): Promise<{ products: Product[]; total: number }> {
  const limit = Math.min(filters.limit ?? 20, 100)
  const offset = filters.offset ?? 0
  const catMap = await categoriesRepo.getCategoriesMap(supabase)

  let query = supabase.from('products').select('*', { count: 'exact' })

  if (filters.search) {
    query = query.or(
      `name.ilike.%${filters.search}%,short_description.ilike.%${filters.search}%`
    )
  }
  if (filters.status) query = query.eq('status', filters.status)

  if (filters.category) {
    const c = [...catMap.values()].find((x) => x.slug === filters.category)
    if (c) query = query.eq('category_id', c.id)
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error
  return {
    products: (data ?? []).map((r) => enrichProduct(r as Product, catMap)),
    total: count ?? 0,
  }
}

export async function getProductBySlug(
  supabase: SupabaseClient,
  slug: string,
  activeOnly = true
): Promise<Product | null> {
  let query = supabase.from('products').select('*').eq('slug', slug)
  if (activeOnly) query = query.eq('status', 'active')
  const { data, error } = await query.maybeSingle()
  if (error) throw error
  if (!data) return null
  const catMap = await categoriesRepo.getCategoriesMap(supabase)
  return enrichProduct(data as Product, catMap)
}

export async function getProductById(
  supabase: SupabaseClient,
  id: number
): Promise<Product | null> {
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) return null
  const catMap = await categoriesRepo.getCategoriesMap(supabase)
  return enrichProduct(data as Product, catMap)
}

export async function slugExists(
  supabase: SupabaseClient,
  slug: string,
  excludeId?: number
): Promise<boolean> {
  let q = supabase.from('products').select('id').eq('slug', slug)
  if (excludeId) q = q.neq('id', excludeId)
  const { data, error } = await q.maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function createProduct(
  supabase: SupabaseClient,
  payload: Record<string, unknown>
): Promise<{ id: number; slug: string }> {
  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select('id, slug')
    .single()
  if (error) throw error
  return data as { id: number; slug: string }
}

export async function updateProduct(
  supabase: SupabaseClient,
  id: number,
  payload: Record<string, unknown>
): Promise<{ slug: string }> {
  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select('slug')
    .single()
  if (error) throw error
  return data as { slug: string }
}

export async function deleteProduct(supabase: SupabaseClient, id: number): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}

export async function listRelatedProducts(
  supabase: SupabaseClient,
  categoryId: number,
  excludeId: number,
  limit = 4
): Promise<Product[]> {
  const catMap = await categoriesRepo.getCategoriesMap(supabase)
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('category_id', categoryId)
    .eq('status', 'active')
    .neq('id', excludeId)
    .order('featured', { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data ?? []).map((r) => enrichProduct(r as Product, catMap))
}

export async function countProducts(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
  if (error) throw error
  return count ?? 0
}
