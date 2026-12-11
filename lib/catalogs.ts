import { supabase } from "./supabase"

export interface CatalogItem {
  id: string
  brand: string
  title: string
  description: string
  fileUrl: string
  fileName: string
  createdAt: string
}

const SPREADSHEET_EXTENSIONS = ["xlsx", "xls", "xlsm", "csv", "ods"]

/** Catalog entries can be PDFs or spreadsheets; the file extension tells them apart. */
export function isSpreadsheet(fileNameOrUrl: string): boolean {
  const ext = fileNameOrUrl.split("?")[0].split(".").pop()?.toLowerCase() ?? ""
  return SPREADSHEET_EXTENSIONS.includes(ext)
}

export const CATALOG_FILE_ACCEPT =
  "application/pdf,.xlsx,.xls,.xlsm,.csv,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"

type CatalogRow = {
  id: string
  brand: string
  title: string
  description: string
  file_url: string
  file_name: string
  created_at: string
}

function rowToCatalog(row: CatalogRow): CatalogItem {
  return {
    id: row.id,
    brand: row.brand,
    title: row.title,
    description: row.description,
    fileUrl: row.file_url,
    fileName: row.file_name,
    createdAt: row.created_at,
  }
}

export async function getCatalogs(): Promise<CatalogItem[]> {
  const { data, error } = await supabase
    .from("catalogs")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as CatalogRow[]).map(rowToCatalog)
}

export async function getCatalogsByBrand(brand: string): Promise<CatalogItem[]> {
  const { data, error } = await supabase
    .from("catalogs")
    .select("*")
    .eq("brand", brand)
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as CatalogRow[]).map(rowToCatalog)
}

export async function addCatalog(
  data: Omit<CatalogItem, "id" | "createdAt">
): Promise<CatalogItem | null> {
  const { data: row, error } = await supabase
    .from("catalogs")
    .insert({
      brand: data.brand,
      title: data.title,
      description: data.description,
      file_url: data.fileUrl,
      file_name: data.fileName,
    })
    .select()
    .single()
  if (error) { console.error(error?.message ?? error); return null }
  return rowToCatalog(row as CatalogRow)
}

export async function updateCatalog(
  id: string,
  data: Partial<Omit<CatalogItem, "id" | "createdAt">>
): Promise<CatalogItem | null> {
  const payload: Partial<CatalogRow> = {}
  if (data.brand !== undefined) payload.brand = data.brand
  if (data.title !== undefined) payload.title = data.title
  if (data.description !== undefined) payload.description = data.description
  if (data.fileUrl !== undefined) payload.file_url = data.fileUrl
  if (data.fileName !== undefined) payload.file_name = data.fileName
  const { data: row, error } = await supabase
    .from("catalogs")
    .update(payload)
    .eq("id", id)
    .select()
    .single()
  if (error) { console.error(error?.message ?? error); return null }
  return rowToCatalog(row as CatalogRow)
}

export async function deleteCatalog(id: string): Promise<void> {
  const { error } = await supabase.from("catalogs").delete().eq("id", id)
  if (error) console.error(error?.message ?? error)
}
