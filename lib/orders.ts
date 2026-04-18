import { supabase } from "./supabase"

export interface Order {
  id: string
  clientId: string
  fileUrl: string
  fileName: string
  originalName: string
  description: string
  uploadedAt: string
}

type OrderRow = {
  id: string
  client_id: string
  file_url: string
  file_name: string
  original_name: string
  description: string | null
  uploaded_at: string
}

function rowToOrder(row: OrderRow): Order {
  return {
    id: row.id,
    clientId: row.client_id,
    fileUrl: row.file_url,
    fileName: row.file_name,
    originalName: row.original_name,
    description: row.description ?? "",
    uploadedAt: row.uploaded_at,
  }
}

export async function getOrdersByClient(clientId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("client_id", clientId)
    .order("uploaded_at", { ascending: false })
  if (error) { console.error(error.message); return [] }
  return (data as OrderRow[]).map(rowToOrder)
}

export async function addOrder(data: {
  clientId: string
  fileUrl: string
  fileName: string
  originalName: string
  description: string
}): Promise<{ order: Order | null; error: string | null }> {
  const { data: row, error } = await supabase
    .from("orders")
    .insert({
      client_id: data.clientId,
      file_url: data.fileUrl,
      file_name: data.fileName,
      original_name: data.originalName,
      description: data.description,
    })
    .select()
    .single()
  if (error) return { order: null, error: error.message }
  return { order: rowToOrder(row as OrderRow), error: null }
}

export async function deleteOrder(id: string): Promise<void> {
  const { error } = await supabase.from("orders").delete().eq("id", id)
  if (error) console.error(error.message)
}
