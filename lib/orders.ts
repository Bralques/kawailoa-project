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

/**
 * Order data now goes through server-side API routes backed by the
 * Supabase service role key — "orders" is exactly the purchase-history
 * data that must not be dumpable via the public anon key.
 */

export async function getOrdersByClient(clientId: string): Promise<Order[]> {
  const res = await fetch(`/api/client/${clientId}/orders`)
  if (!res.ok) { console.error(await res.text()); return [] }
  const { orders } = await res.json()
  return (orders as OrderRow[]).map(rowToOrder)
}

export async function addOrder(data: {
  clientId: string
  fileUrl: string
  fileName: string
  originalName: string
  description: string
}): Promise<{ order: Order | null; error: string | null }> {
  const res = await fetch("/api/admin/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { order: null, error: json.error || "Erro ao adicionar pedido" }
  return { order: rowToOrder(json.order as OrderRow), error: null }
}

export async function deleteOrder(id: string): Promise<void> {
  const res = await fetch(`/api/admin/orders/${id}`, { method: "DELETE" })
  if (!res.ok) console.error(await res.text())
}
