import { NextResponse } from "next/server"
import { getSupabaseAdminSafe, CLIENT_COLUMNS } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase
    .from("clients")
    .select(CLIENT_COLUMNS)
    .order("registered_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ clients: data })
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: "Corpo inválido" }, { status: 400 })

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase
    .from("clients")
    .insert({
      company_name: body.companyName,
      trade_name: body.tradeName || null,
      cnpj: body.cnpj,
      contact_name: body.contactName,
      email: body.email,
      phone: body.phone,
      city: body.city || "",
      state: body.state || "",
      active: body.active,
    })
    .select(CLIENT_COLUMNS)
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ client: data })
}
