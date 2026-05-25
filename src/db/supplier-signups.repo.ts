import type { SupabaseClient } from '@supabase/supabase-js'
import type { SupplierSignup } from '../types'

export async function findDuplicate(
  supabase: SupabaseClient,
  email: string,
  companyName: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('supplier_signups')
    .select('id')
    .eq('email', email)
    .eq('company_name', companyName)
    .maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function createSignup(
  supabase: SupabaseClient,
  payload: Record<string, unknown>
): Promise<{ id: number }> {
  const { data, error } = await supabase
    .from('supplier_signups')
    .insert(payload)
    .select('id')
    .single()
  if (error) throw error
  return data as { id: number }
}

export async function listSignupsAdmin(
  supabase: SupabaseClient,
  status?: string
): Promise<{ signups: SupplierSignup[]; total: number; new_count: number }> {
  let query = supabase.from('supplier_signups').select('*').order('created_at', { ascending: false }).limit(200)
  if (status) query = query.eq('status', status)

  const { data, error } = await query
  if (error) throw error

  const { count: total } = await supabase
    .from('supplier_signups')
    .select('*', { count: 'exact', head: true })

  const { count: new_count } = await supabase
    .from('supplier_signups')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'new')

  return {
    signups: (data ?? []) as SupplierSignup[],
    total: total ?? 0,
    new_count: new_count ?? 0,
  }
}

export async function updateSignupStatus(
  supabase: SupabaseClient,
  id: number,
  status: string
): Promise<void> {
  const { error } = await supabase.from('supplier_signups').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteSignup(supabase: SupabaseClient, id: number): Promise<void> {
  const { error } = await supabase.from('supplier_signups').delete().eq('id', id)
  if (error) throw error
}
