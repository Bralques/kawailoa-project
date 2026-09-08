import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

type BulkRow = {
  companyName: string
  tradeName: string
  cnpj: string
  contactName: string
  email: string
  phone: string
  city?: string
  state?: string
  active: boolean
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const rows = body?.rows as BulkRow[] | undefined
  if (!Array.isArray(rows)) return NextResponse.json({ error: "Corpo inválido" }, { status: 400 })

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const errors: string[] = []
  let added = 0

  const CHUNK = 50
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK).map((r) => ({
      company_name: r.companyName,
      trade_name: r.tradeName || null,
      cnpj: r.cnpj.replace(/\D/g, "").padStart(14, "0"),
      contact_name: r.contactName || "",
      email: r.email || "",
      phone: r.phone || "",
      city: r.city || "",
      state: r.state || "",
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

  return NextResponse.json({ added, errors })
}
