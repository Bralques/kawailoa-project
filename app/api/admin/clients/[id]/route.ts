import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: "Corpo inválido" }, { status: 400 })

  const updates: Record<string, unknown> = {}
  if (body.companyName !== undefined) updates.company_name = body.companyName
  if (body.tradeName !== undefined) updates.trade_name = body.tradeName || null
  if (body.cnpj !== undefined) updates.cnpj = body.cnpj
  if (body.contactName !== undefined) updates.contact_name = body.contactName
  if (body.email !== undefined) updates.email = body.email
  if (body.phone !== undefined) updates.phone = body.phone
  if (body.active !== undefined) updates.active = body.active
  // Changing the city invalidates any cached geocode — the trip planner
  // will lazily re-geocode and re-cache lat/lng the next time it's needed.
  if (body.city !== undefined || body.state !== undefined) {
    if (body.city !== undefined) updates.city = body.city
    if (body.state !== undefined) updates.state = body.state
    updates.lat = null
    updates.lng = null
  }

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { error } = await supabase.from("clients").update(updates).eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const { id } = await params
  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { error } = await supabase.from("clients").delete().eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
