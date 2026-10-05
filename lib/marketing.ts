import { supabase } from "./supabase"

export const MARKETING_TYPES = [
  "Fotos de Produto",
  "Campanha",
  "Lookbook",
  "Mídias Sociais",
  "Vídeos",
  "Guia de Estilo",
  "Outros",
] as const

/** Types that belong to the Treinamentos area (collection videos etc.). */
export const TRAINING_TYPES = [
  "Vídeo de Coleção",
  "Apresentação de Coleção",
  "Treinamento de Produto",
] as const

export const MATERIAL_TYPES = [...MARKETING_TYPES, ...TRAINING_TYPES] as const

export type MaterialType = (typeof MATERIAL_TYPES)[number]

export type MaterialSection = "marketing" | "treinamentos"

export const SECTION_TYPES: Record<MaterialSection, readonly MaterialType[]> = {
  marketing: MARKETING_TYPES,
  treinamentos: TRAINING_TYPES,
}

/** The section is derived from the type, so no extra column is needed. */
export function materialSection(type: string): MaterialSection {
  return (TRAINING_TYPES as readonly string[]).includes(type) ? "treinamentos" : "marketing"
}

/** Folder name used to group materials inside a brand. */
export const NO_COLLECTION = "Geral"

export function collectionOf(m: { collection: string }): string {
  return m.collection.trim().replace(/\s+/g, " ") || NO_COLLECTION
}

/**
 * Grouping key for folders: "Verão 26 27" and "verao 26 27" land in the
 * same folder.
 */
export function collectionKey(m: { collection: string }): string {
  return collectionOf(m).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
}

/**
 * Groups materials (newest first) into folders by collection. The folder
 * keeps the spelling of its most recent item.
 */
export function groupByCollection<T extends { collection: string }>(items: T[]): { name: string; items: T[] }[] {
  const map = new Map<string, { name: string; items: T[] }>()
  for (const m of items) {
    const key = collectionKey(m)
    const folder = map.get(key) ?? { name: collectionOf(m), items: [] }
    folder.items.push(m)
    map.set(key, folder)
  }
  return [...map.values()]
}

export interface MarketingMaterial {
  id: string
  brand: string
  type: MaterialType
  title: string
  description: string
  link: string
  collection: string
  createdAt: string
}

type MaterialRow = {
  id: string
  brand: string
  type: string
  title: string
  description: string
  link: string
  collection: string
  created_at: string
}

function rowToMaterial(row: MaterialRow): MarketingMaterial {
  return {
    id: row.id,
    brand: row.brand,
    type: row.type as MaterialType,
    title: row.title,
    description: row.description,
    link: row.link,
    collection: row.collection,
    createdAt: row.created_at,
  }
}

export async function getMarketingMaterials(): Promise<MarketingMaterial[]> {
  const { data, error } = await supabase
    .from("marketing_materials")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as MaterialRow[]).map(rowToMaterial)
}

export async function addMaterial(
  data: Omit<MarketingMaterial, "id" | "createdAt">
): Promise<MarketingMaterial | null> {
  const { data: row, error } = await supabase
    .from("marketing_materials")
    .insert({
      brand: data.brand,
      type: data.type,
      title: data.title,
      description: data.description,
      link: data.link,
      collection: data.collection,
    })
    .select()
    .single()
  if (error) { console.error(error?.message ?? error); return null }
  return rowToMaterial(row as MaterialRow)
}

export async function updateMaterial(
  id: string,
  data: Partial<Omit<MarketingMaterial, "id" | "createdAt">>
): Promise<{ error: string | null }> {
  const { error } = await supabase.from("marketing_materials").update(data).eq("id", id)
  if (error) return { error: error.message }
  return { error: null }
}

export async function deleteMaterial(id: string): Promise<void> {
  const { error } = await supabase.from("marketing_materials").delete().eq("id", id)
  if (error) console.error(error?.message ?? error)
}
