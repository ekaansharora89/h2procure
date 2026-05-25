import type { SupabaseClient } from '@supabase/supabase-js'
import type { Profile } from '../types'

export async function getProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data as Profile | null
}

export async function isAdmin(supabase: SupabaseClient, userId: string): Promise<boolean> {
  const profile = await getProfile(supabase, userId)
  return profile?.role === 'admin'
}
