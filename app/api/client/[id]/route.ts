import { NextResponse } from "next/server"
import { getSupabaseAdminSafe, CLIENT_COLUMNS } from "@/lib/supabase-admin"

export const runtime = "nodejs"

/**
 * Fetches a single client's public-safe fields by id. Not admin-gated —
 * this backs the logged-in client's own profile badge (their id comes
 * from localStorage after login) and the admin's client list detail
 * views. Safe because ids are unguessable UUIDs, unlike CNPJ.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase.from("clients").select(CLIENT_COLUMNS).eq("id", id).single()
  if (error || !data) return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 })
  return NextResponse.json({ client: data })
}
