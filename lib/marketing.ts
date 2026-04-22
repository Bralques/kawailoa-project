import { supabase } from "./supabase"

export const MATERIAL_TYPES = [
  "Fotos de Produto",
  "Campanha",
  "Lookbook",
  "Mídias Sociais",
  "Vídeos",
  "Guia de Estilo",
  "Outros",
] as const

export type MaterialType = (typeof MATERIAL_TYPES)[number]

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
