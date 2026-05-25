import type { SupabaseClient } from '@supabase/supabase-js'
import type { Inquiry } from '../types'

export async function createInquiry(
  supabase: SupabaseClient,
  payload: Record<string, unknown>
): Promise<{ id: number }> {
  const { data, error } = await supabase.from('inquiries').insert(payload).select('id').single()
  if (error) throw error
  return data as { id: number }
}

export async function listInquiriesAdmin(
  supabase: SupabaseClient,
  filters: { status?: string; type?: string; limit?: number; offset?: number }
): Promise<{ inquiries: Inquiry[]; total: number; new_count: number }> {
  const limit = Math.min(filters.limit ?? 50, 200)
  const offset = filters.offset ?? 0

  let query = supabase.from('inquiries').select('*', { count: 'exact' })

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.type) query = query.eq('inquiry_type', filters.type)

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error

  const inquiries = (data ?? []) as Inquiry[]
  const productIds = [...new Set(inquiries.map((i) => i.product_id).filter(Boolean))] as number[]
  const serviceIds = [...new Set(inquiries.map((i) => i.service_id).filter(Boolean))] as number[]

  const [products, services] = await Promise.all([
    productIds.length
      ? supabase.from('products').select('id, name').in('id', productIds)
      : { data: [] },
    serviceIds.length
      ? supabase.from('services').select('id, name').in('id', serviceIds)
      : { data: [] },
  ])

  const productNames = new Map((products.data ?? []).map((p) => [(p as { id: number }).id, (p as { name: string }).name]))
  const serviceNames = new Map((services.data ?? []).map((s) => [(s as { id: number }).id, (s as { name: string }).name]))

  const enriched = inquiries.map((i) => ({
    ...i,
    product_name: i.product_id ? productNames.get(i.product_id) : undefined,
    service_name: i.service_id ? serviceNames.get(i.service_id) : undefined,
  }))

  const { count: newCount } = await supabase
    .from('inquiries')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'new')

  return {
    inquiries: enriched,
    total: count ?? 0,
    new_count: newCount ?? 0,
  }
}

export async function updateInquiryStatus(
  supabase: SupabaseClient,
  id: number,
  status: string
): Promise<void> {
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteInquiry(supabase: SupabaseClient, id: number): Promise<void> {
  const { error } = await supabase.from('inquiries').delete().eq('id', id)
  if (error) throw error
}

export async function countInquiries(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from('inquiries')
    .select('*', { count: 'exact', head: true })
  if (error) throw error
  return count ?? 0
}

export async function countNewInquiries(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from('inquiries')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'new')
  if (error) throw error
  return count ?? 0
}

export async function recentInquiries(supabase: SupabaseClient, limit = 5): Promise<Inquiry[]> {
  const { inquiries } = await listInquiriesAdmin(supabase, { limit })
  return inquiries
}
