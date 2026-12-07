import { supabase } from "./supabase"

export interface ProductVariation {
  id: string
  size: string
  color: string
  stock: number
}

export interface Product {
  id: string
  name: string
  brand: string
  category: string
  /** Empty when the category has no subcategories (see SUBCATEGORIES). */
  subcategory: string
  description: string
  price: number
  images: string[]
  variations: ProductVariation[]
  featured: boolean
  createdAt: string
}

export const BRANDS = ["Volcom", "Hang Loose", "Hurley", "Rusty", "Vissla", "Okdok", "Allabard"] as const

/**
 * Kawai Sports brands (licensed club merchandise). Scoped to the store only —
 * not part of BRANDS, so they stay out of the reseller form, which is
 * specific to the surf/street representação business.
 */
export const SPORTS_BRANDS = ["São Paulo", "Santos", "Corinthians"] as const

/** Every brand sold in the Kawailoa Store (surf/street + Kawai Sports). */
export const STORE_BRANDS = [...BRANDS, ...SPORTS_BRANDS] as const

/**
 * BRANDS plus a single grouped "Times" entry, for catalogs and marketing
 * materials only — those cover official club merchandise as one bucket
 * rather than splitting it per club like the store's product filters do.
 */
export const CATALOG_MARKETING_BRANDS = [...BRANDS, "Times"] as const

export const CATEGORIES = [
  "Camisetas",
  "Bermudas",
  "Bones",
  "Calcados",
  "Acessorios",
  "Moda Feminina",
  "Juvenil",
  "Moletom",
  "Manga Longa",
  "Infantil",
] as const

/** Optional second level under a category, e.g. Acessorios › Oculos. */
export const SUBCATEGORIES: Partial<Record<(typeof CATEGORIES)[number], readonly string[]>> = {
  Acessorios: ["Oculos", "Mochila", "Bone", "Meia", "Carteira"],
}

export function getSubcategories(category: string): readonly string[] {
  return SUBCATEGORIES[category as (typeof CATEGORIES)[number]] ?? []
}

type ProductRow = {
  id: string
  name: string
  brand: string
  category: string
  subcategory: string | null
  description: string
  price: number
  images: string[]
  variations: ProductVariation[]
  featured: boolean
  created_at: string
}

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    subcategory: row.subcategory ?? "",
    description: row.description,
    price: row.price,
    images: row.images ?? [],
    variations: row.variations ?? [],
    featured: row.featured,
    createdAt: row.created_at,
  }
}

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as ProductRow[]).map(rowToProduct)
}

export async function addProduct(product: Omit<Product, "id" | "createdAt">): Promise<Product | null> {
  const { data: row, error } = await supabase
    .from("products")
    .insert({
      name: product.name,
      brand: product.brand,
      category: product.category,
      subcategory: product.subcategory || null,
      description: product.description,
      price: product.price,
      images: product.images,
      variations: product.variations,
      featured: product.featured,
    })
    .select()
    .single()
  if (error) { console.error(error?.message ?? error); return null }
  return rowToProduct(row as ProductRow)
}

export async function updateProduct(id: string, updates: Partial<Omit<Product, "id" | "createdAt">>): Promise<void> {
  const dbUpdates: Record<string, unknown> = {}
  if (updates.name        !== undefined) dbUpdates.name        = updates.name
  if (updates.brand       !== undefined) dbUpdates.brand       = updates.brand
  if (updates.category    !== undefined) dbUpdates.category    = updates.category
  if (updates.subcategory !== undefined) dbUpdates.subcategory = updates.subcategory || null
  if (updates.description !== undefined) dbUpdates.description = updates.description
  if (updates.price       !== undefined) dbUpdates.price       = updates.price
  if (updates.images      !== undefined) dbUpdates.images      = updates.images
  if (updates.variations  !== undefined) dbUpdates.variations  = updates.variations
  if (updates.featured    !== undefined) dbUpdates.featured    = updates.featured
  const { error } = await supabase.from("products").update(dbUpdates).eq("id", id)
  if (error) console.error(error?.message ?? error)
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) console.error(error?.message ?? error)
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase.from("products").select("*").eq("id", id).single()
  if (error || !data) return null
  return rowToProduct(data as ProductRow)
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("featured", true)
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as ProductRow[]).map(rowToProduct)
}

export async function getProductsByBrand(brand: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("brand", brand)
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as ProductRow[]).map(rowToProduct)
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category", category)
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as ProductRow[]).map(rowToProduct)
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price)
}
