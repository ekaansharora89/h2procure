import type { SupabaseClient } from '@supabase/supabase-js'
import type { Category } from '../types'

export async function listParentCategoriesWithCounts(
  supabase: SupabaseClient
): Promise<Category[]> {
  const { data: parents, error } = await supabase
    .from('categories')
    .select('*')
    .is('parent_id', null)
    .order('sort_order', { ascending: true })

  if (error) throw error

  const { data: products } = await supabase
    .from('products')
    .select('category_id')
    .eq('status', 'active')

  const counts = new Map<number, number>()
  for (const p of products ?? []) {
    const id = (p as { category_id: number }).category_id
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }

  return (parents ?? []).map((c) => ({
    ...(c as Category),
    product_count: counts.get((c as Category).id) ?? 0,
  }))
}

export async function listSubcategoriesWithCounts(
  supabase: SupabaseClient
): Promise<Category[]> {
  const { data: subs, error } = await supabase
    .from('categories')
    .select('*')
    .not('parent_id', 'is', null)
    .order('sort_order', { ascending: true })

  if (error) throw error

  const { data: products } = await supabase
    .from('products')
    .select('category_id')
    .eq('status', 'active')

  const counts = new Map<number, number>()
  for (const p of products ?? []) {
    const id = (p as { category_id: number }).category_id
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }

  return (subs ?? []).map((c) => ({
    ...(c as Category),
    product_count: counts.get((c as Category).id) ?? 0,
  }))
}

export async function listAllCategories(supabase: SupabaseClient): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('parent_id', { ascending: true, nullsFirst: true })
    .order('sort_order', { ascending: true })

  if (error) throw error
  return (data ?? []) as Category[]
}

export async function getCategoryBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<{ category: Category; subcategories: Category[] } | null> {
  const { data: category, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error) throw error
  if (!category) return null

  const { data: subcategories, error: subErr } = await supabase
    .from('categories')
    .select('*')
    .eq('parent_id', (category as Category).id)
    .order('sort_order', { ascending: true })

  if (subErr) throw subErr
  return { category: category as Category, subcategories: (subcategories ?? []) as Category[] }
}

export async function getCategoryById(
  supabase: SupabaseClient,
  id: number
): Promise<Category | null> {
  const { data, error } = await supabase.from('categories').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Category | null
}

export async function slugExists(
  supabase: SupabaseClient,
  slug: string,
  excludeId?: number
): Promise<boolean> {
  let q = supabase.from('categories').select('id').eq('slug', slug)
  if (excludeId) q = q.neq('id', excludeId)
  const { data, error } = await q.maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function createCategory(
  supabase: SupabaseClient,
  payload: Record<string, unknown>
): Promise<{ id: number }> {
  const { data, error } = await supabase.from('categories').insert(payload).select('id').single()
  if (error) throw error
  return data as { id: number }
}

export async function updateCategory(
  supabase: SupabaseClient,
  id: number,
  payload: Record<string, unknown>
): Promise<void> {
  const { error } = await supabase.from('categories').update(payload).eq('id', id)
  if (error) throw error
}

export async function deleteCategory(supabase: SupabaseClient, id: number): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw error
}

export async function countCategories(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from('categories')
    .select('*', { count: 'exact', head: true })
  if (error) throw error
  return count ?? 0
}

export async function getCategoriesMap(
  supabase: SupabaseClient
): Promise<Map<number, Category>> {
  const { data, error } = await supabase.from('categories').select('*')
  if (error) throw error
  const map = new Map<number, Category>()
  for (const c of data ?? []) map.set((c as Category).id, c as Category)
  return map
}
