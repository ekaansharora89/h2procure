import type { SupabaseClient } from '@supabase/supabase-js'
import type { Service } from '../types'

export async function listServices(
  supabase: SupabaseClient,
  activeOnly = true
): Promise<Service[]> {
  let query = supabase.from('services').select('*').order('category').order('name')
  if (activeOnly) query = query.eq('status', 'active')
  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Service[]
}

export async function getServiceById(
  supabase: SupabaseClient,
  id: number
): Promise<Service | null> {
  const { data, error } = await supabase.from('services').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Service | null
}

export async function getServiceBySlug(
  supabase: SupabaseClient,
  slug: string,
  activeOnly = true
): Promise<Service | null> {
  let query = supabase.from('services').select('*').eq('slug', slug)
  if (activeOnly) query = query.eq('status', 'active')
  const { data, error } = await query.maybeSingle()
  if (error) throw error
  return data as Service | null
}

export async function slugExists(
  supabase: SupabaseClient,
  slug: string,
  excludeId?: number
): Promise<boolean> {
  let q = supabase.from('services').select('id').eq('slug', slug)
  if (excludeId) q = q.neq('id', excludeId)
  const { data, error } = await q.maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function createService(
  supabase: SupabaseClient,
  payload: Record<string, unknown>
): Promise<{ id: number }> {
  const { data, error } = await supabase.from('services').insert(payload).select('id').single()
  if (error) throw error
  return data as { id: number }
}

export async function updateService(
  supabase: SupabaseClient,
  id: number,
  payload: Record<string, unknown>
): Promise<void> {
  const { error } = await supabase.from('services').update(payload).eq('id', id)
  if (error) throw error
}

export async function deleteService(supabase: SupabaseClient, id: number): Promise<void> {
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error
}

export async function countServices(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from('services')
    .select('*', { count: 'exact', head: true })
  if (error) throw error
  return count ?? 0
}
