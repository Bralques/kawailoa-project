import { supabase } from "./supabase"

export interface Client {
  id: string
  companyName: string  // Razão Social
  tradeName: string    // Nome Fantasia
  cnpj: string         // digits only, 14 chars
  contactName: string
  email: string
  phone: string
  active: boolean
  registeredAt: string
  lastLoginAt: string | null
  loginCount: number
}

type ClientRow = {
  id: string
  company_name: string
  trade_name: string | null
  cnpj: string
  contact_name: string
  email: string
  phone: string
  active: boolean
  registered_at: string
  last_login_at: string | null
  login_count: number
}

function rowToClient(row: ClientRow): Client {
  return {
    id: row.id,
    companyName: row.company_name,
    tradeName: row.trade_name ?? "",
    cnpj: row.cnpj,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    active: row.active,
    registeredAt: row.registered_at,
    lastLoginAt: row.last_login_at,
    loginCount: row.login_count,
  }
}

export async function getClientById(id: string): Promise<Client | null> {
  const { data, error } = await supabase.from("clients").select("*").eq("id", id).single()
  if (error || !data) return null
  return rowToClient(data as ClientRow)
}

export async function bulkAddClients(
  rows: Array<Omit<Client, "id" | "registeredAt" | "lastLoginAt" | "loginCount">>
): Promise<{ added: number; errors: string[] }> {
  const errors: string[] = []
  let added = 0

  // Insert in chunks of 50 to avoid request size limits
  const CHUNK = 50
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK).map((r) => ({
      company_name: r.companyName,
      trade_name: r.tradeName || null,
      cnpj: r.cnpj.replace(/\D/g, "").padStart(14, "0"),
      contact_name: r.contactName || "",
      email: r.email || "",
      phone: r.phone || "",
      active: r.active,
    }))
    const { data, error } = await supabase
      .from("clients")
      .upsert(chunk, { onConflict: "cnpj", ignoreDuplicates: false })
      .select("id")
    if (error) {
      errors.push(`Lote ${Math.floor(i / CHUNK) + 1}: ${error.message}`)
    } else {
      added += data?.length ?? chunk.length
    }
  }

  return { added, errors }
}

export async function getClients(): Promise<Client[]> {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("registered_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as ClientRow[]).map(rowToClient)
}

export async function addClient(
  data: Omit<Client, "id" | "registeredAt" | "lastLoginAt" | "loginCount">
): Promise<{ client: Client | null; error: string | null }> {
  const { data: row, error } = await supabase
    .from("clients")
    .insert({
      company_name: data.companyName,
      trade_name: data.tradeName || null,
      cnpj: data.cnpj,
      contact_name: data.contactName,
      email: data.email,
      phone: data.phone,
      active: data.active,
    })
    .select()
    .single()
  if (error) return { client: null, error: error.message }
  return { client: rowToClient(row as ClientRow), error: null }
}

export async function updateClient(
  id: string,
  data: Partial<Omit<Client, "id" | "registeredAt">>
): Promise<{ error: string | null }> {
  const updates: Record<string, unknown> = {}
  if (data.companyName  !== undefined) updates.company_name  = data.companyName
  if (data.tradeName    !== undefined) updates.trade_name    = data.tradeName || null
  if (data.cnpj         !== undefined) updates.cnpj          = data.cnpj
  if (data.contactName  !== undefined) updates.contact_name  = data.contactName
  if (data.email        !== undefined) updates.email         = data.email
  if (data.phone        !== undefined) updates.phone         = data.phone
  if (data.active       !== undefined) updates.active        = data.active
  if (data.lastLoginAt  !== undefined) updates.last_login_at = data.lastLoginAt
  if (data.loginCount   !== undefined) updates.login_count   = data.loginCount
  const { error } = await supabase.from("clients").update(updates).eq("id", id)
  if (error) return { error: error.message }
  return { error: null }
}

export async function deleteClient(id: string): Promise<void> {
  const { error } = await supabase.from("clients").delete().eq("id", id)
  if (error) console.error(error?.message ?? error)
}

export async function recordClientLogin(id: string): Promise<void> {
  const { data: row } = await supabase
    .from("clients")
    .select("login_count")
    .eq("id", id)
    .single()
  const count = (row as { login_count: number } | null)?.login_count ?? 0
  await supabase.from("clients").update({
    last_login_at: new Date().toISOString(),
    login_count: count + 1,
  }).eq("id", id)
}

/**
 * Find an active client by CNPJ.
 * Accepts 8-digit raiz or full 14-digit CNPJ.
 */
export async function findClientByCnpj(input: string): Promise<Client | null> {
  const digits = input.replace(/\D/g, "")

  if (digits.length === 8) {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .eq("active", true)
      .like("cnpj", `${digits}%`)
      .limit(1)
    if (error || !data || data.length === 0) return null
    return rowToClient(data[0] as ClientRow)
  }

  if (digits.length >= 11) {
    const normalized = digits.slice(0, 14).padStart(14, "0")
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .eq("active", true)
      .eq("cnpj", normalized)
      .limit(1)
    if (error || !data || data.length === 0) return null
    return rowToClient(data[0] as ClientRow)
  }

  return null
}

export function formatCnpj(cnpj: string): string {
  const d = cnpj.replace(/\D/g, "").padStart(14, "0")
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12, 14)}`
}

/** Apply CNPJ mask as the user types: XX.XXX.XXX/XXXX-XX */
export function maskCnpj(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14)
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2")
}
