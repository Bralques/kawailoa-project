export interface Client {
  id: string
  companyName: string  // Razão Social
  tradeName: string    // Nome Fantasia
  cnpj: string         // digits only, 14 chars
  contactName: string
  email: string
  phone: string
  city: string
  state: string        // UF, 2 letters
  lat: number | null   // geocoded lazily by the trip planner, cached here
  lng: number | null
  active: boolean
  registeredAt: string
  lastLoginAt: string | null
  loginCount: number
  passwordSet: boolean // false = still on the default (first-access) password
}

type ClientRow = {
  id: string
  company_name: string
  trade_name: string | null
  cnpj: string
  contact_name: string
  email: string
  phone: string
  city: string | null
  state: string | null
  lat: number | null
  lng: number | null
  active: boolean
  registered_at: string
  last_login_at: string | null
  login_count: number
  password_set: boolean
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
    city: row.city ?? "",
    state: row.state ?? "",
    lat: row.lat,
    lng: row.lng,
    active: row.active,
    registeredAt: row.registered_at,
    lastLoginAt: row.last_login_at,
    loginCount: row.login_count,
    passwordSet: row.password_set,
  }
}

/**
 * All client data now goes through server-side API routes backed by the
 * Supabase service role key — the "clients" table's RLS denies the public
 * anon key entirely, since CNPJ/email/phone (and, indirectly, purchase
 * history via orders) must not be dumpable by anyone holding that key.
 */

export async function getClientById(id: string): Promise<Client | null> {
  const res = await fetch(`/api/client/${id}`)
  if (!res.ok) return null
  const { client } = await res.json()
  return rowToClient(client as ClientRow)
}

export async function getClients(): Promise<Client[]> {
  const res = await fetch("/api/admin/clients")
  if (!res.ok) { console.error(await res.text()); return [] }
  const { clients } = await res.json()
  return (clients as ClientRow[]).map(rowToClient)
}

export async function addClient(
  data: Omit<Client, "id" | "registeredAt" | "lastLoginAt" | "loginCount" | "passwordSet" | "lat" | "lng">
): Promise<{ client: Client | null; error: string | null }> {
  const res = await fetch("/api/admin/clients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { client: null, error: json.error || "Erro ao cadastrar cliente" }
  return { client: rowToClient(json.client as ClientRow), error: null }
}

export async function updateClient(
  id: string,
  data: Partial<Omit<Client, "id" | "registeredAt">>
): Promise<{ error: string | null }> {
  const res = await fetch(`/api/admin/clients/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { error: json.error || "Erro ao atualizar cliente" }
  return { error: null }
}

export async function deleteClient(id: string): Promise<void> {
  const res = await fetch(`/api/admin/clients/${id}`, { method: "DELETE" })
  if (!res.ok) console.error(await res.text())
}

/** Resets a client back to the default (first-access) password. */
export async function resetClientPassword(id: string): Promise<{ error: string | null }> {
  const res = await fetch(`/api/admin/clients/${id}/reset-password`, { method: "POST" })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { error: json.error || "Erro ao resetar senha" }
  return { error: null }
}

export async function bulkAddClients(
  rows: Array<Omit<Client, "id" | "registeredAt" | "lastLoginAt" | "loginCount" | "passwordSet" | "lat" | "lng">>
): Promise<{ added: number; errors: string[] }> {
  const res = await fetch("/api/admin/clients/bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows }),
  })
  const json = await res.json().catch(() => ({ added: 0, errors: ["Erro de rede"] }))
  return { added: json.added ?? 0, errors: json.errors ?? (json.error ? [json.error] : []) }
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
