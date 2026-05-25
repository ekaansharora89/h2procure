export type Environment = 'development' | 'staging' | 'production'

export type Bindings = {
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
  SUPABASE_SERVICE_ROLE_KEY: string
  ADMIN_EMAIL?: string
  EMAIL_API_KEY?: string
  ENVIRONMENT?: Environment
  CORS_ORIGINS?: string
}

export type AppVariables = {
  userId?: string
  userEmail?: string
  supabase?: unknown
}

export interface Category {
  id: number
  name: string
  slug: string
  parent_id: number | null
  icon: string | null
  description: string | null
  sort_order: number
  created_at: string
  product_count?: number
}

export interface Product {
  id: number
  name: string
  slug: string
  category_id: number
  subcategory_id: number | null
  short_description: string | null
  description: string | null
  specifications: Record<string, string> | string | null
  image_urls: string[] | string | null
  pdf_url: string | null
  featured: boolean | number
  status: string
  created_at: string
  updated_at: string
  category_name?: string
  category_slug?: string
  subcategory_name?: string
}

export interface Service {
  id: number
  name: string
  slug: string
  category: string
  short_description: string | null
  description: string | null
  capabilities: string[] | string | null
  image_url: string | null
  status: string
  created_at: string
  updated_at: string
}

export interface Inquiry {
  id: number
  inquiry_type: string
  product_id: number | null
  service_id: number | null
  name: string
  company: string | null
  email: string
  phone: string | null
  message: string
  status: string
  created_at: string
  product_name?: string
  service_name?: string
}

export interface SupplierSignup {
  id: number
  company_name: string
  email: string
  rep_name: string
  phone: string | null
  website: string | null
  product_description: string
  product_categories: string[] | null
  annual_turnover: string | null
  gst_number: string | null
  city: string | null
  state: string | null
  message: string | null
  status: string
  created_at: string
}

export interface Profile {
  id: string
  role: string
  display_name: string | null
  created_at: string
}
