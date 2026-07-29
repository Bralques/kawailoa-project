import { supabase } from "./supabase"

export type LeadType = "contato" | "revendedor"
export type LeadStatus = "novo" | "em_andamento" | "concluido"

export interface Lead {
  id: string
  type: LeadType
  name: string
  email: string
  phone: string
  message: string
  data: Record<string, unknown>
  status: LeadStatus
  createdAt: string
}

type LeadRow = {
  id: string
  type: LeadType
  name: string
  email: string | null
  phone: string | null
  message: string | null
  data: Record<string, unknown> | null
  status: LeadStatus
  created_at: string
}

function rowToLead(row: LeadRow): Lead {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    email: row.email ?? "",
    phone: row.phone ?? "",
    message: row.message ?? "",
    data: row.data ?? {},
    status: row.status,
    createdAt: row.created_at,
  }
}

export async function getLeads(): Promise<Lead[]> {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) { console.error(error?.message ?? error); return [] }
  return (data as LeadRow[]).map(rowToLead)
}

export async function createLead(input: {
  type: LeadType
  name: string
  email?: string
  phone?: string
  message?: string
  data?: Record<string, unknown>
}): Promise<{ lead: Lead | null; error: string | null }> {
  const { data: row, error } = await supabase
    .from("leads")
    .insert({
      type: input.type,
      name: input.name,
      email: input.email || null,
      phone: input.phone || null,
      message: input.message || null,
      data: input.data ?? {},
    })
    .select()
    .single()
  if (error) return { lead: null, error: error.message }
  return { lead: rowToLead(row as LeadRow), error: null }
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  const { error } = await supabase.from("leads").update({ status }).eq("id", id)
  if (error) console.error(error?.message ?? error)
}

export async function deleteLead(id: string): Promise<void> {
  const { error } = await supabase.from("leads").delete().eq("id", id)
  if (error) console.error(error?.message ?? error)
}
