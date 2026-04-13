export type Bindings = {
  DB: D1Database;
  ADMIN_EMAIL?: string;
  EMAIL_API_KEY?: string;
  ADMIN_SECRET?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  icon: string | null;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category_id: number;
  subcategory_id: number | null;
  short_description: string | null;
  description: string | null;
  specifications: string | null; // JSON string
  image_urls: string | null;     // JSON array string
  pdf_url: string | null;
  featured: number;
  status: string;
  created_at: string;
  updated_at: string;
  // Joined fields
  category_name?: string;
  category_slug?: string;
  subcategory_name?: string;
}

export interface Service {
  id: number;
  name: string;
  slug: string;
  category: string;
  short_description: string | null;
  description: string | null;
  capabilities: string | null; // JSON array string
  image_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Inquiry {
  id: number;
  inquiry_type: string;
  product_id: number | null;
  service_id: number | null;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  message: string;
  status: string;
  created_at: string;
  // Joined fields
  product_name?: string;
  service_name?: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  name: string | null;
  created_at: string;
}
