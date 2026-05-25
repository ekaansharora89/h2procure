import type { Bindings } from '../types'
import { createServiceClient } from '../lib/supabase'
import * as productsRepo from '../db/products.repo'
import * as categoriesRepo from '../db/categories.repo'
import * as servicesRepo from '../db/services.repo'

export async function getHomePageData(env: Bindings) {
  const supabase = createServiceClient(env)
  const [{ products: featuredProducts }, categories] = await Promise.all([
    productsRepo.listProducts(supabase, { featured: true, limit: 6 }),
    categoriesRepo.listParentCategoriesWithCounts(supabase),
  ])
  return { featuredProducts, categories }
}

export async function getProductsListData(
  env: Bindings,
  opts: { category?: string; subcategory?: string; search?: string }
) {
  const supabase = createServiceClient(env)
  const categories = await categoriesRepo.listAllCategories(supabase)
  const parentCategories = categories.filter((c) => c.parent_id == null)

  let currentCategory = null
  let subcategories: typeof categories = []

  if (opts.category) {
    currentCategory = categories.find((c) => c.slug === opts.category) ?? null
    if (currentCategory) {
      subcategories = categories.filter((c) => c.parent_id === currentCategory!.id)
    }
  }

  const { products, total } = await productsRepo.listProducts(supabase, {
    category: opts.category,
    subcategory: opts.subcategory,
    search: opts.search,
    limit: 100,
  })

  return { products, total, categories: parentCategories, currentCategory, subcategories }
}

export async function getProductDetailData(env: Bindings, slug: string) {
  const supabase = createServiceClient(env)
  const product = await productsRepo.getProductBySlug(supabase, slug)
  if (!product) return { product: null, relatedProducts: [] as Awaited<ReturnType<typeof productsRepo.listRelatedProducts>> }
  const relatedProducts = await productsRepo.listRelatedProducts(
    supabase,
    product.category_id,
    product.id,
    3
  )
  return { product, relatedProducts }
}

export async function getServicesListData(env: Bindings) {
  const supabase = createServiceClient(env)
  return servicesRepo.listServices(supabase, true)
}

export async function getServiceDetailData(env: Bindings, slug: string) {
  const supabase = createServiceClient(env)
  return servicesRepo.getServiceBySlug(supabase, slug)
}
