import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"

export const runtime = "nodejs"

/**
 * Lists a client's orders. Not admin-gated — backs both the client's own
 * /pedidos page (their id comes from localStorage after login) and the
 * admin's order view for a given client. Safe because ids are unguessable
 * UUIDs, unlike CNPJ.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("client_id", id)
    .order("uploaded_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ orders: data })
}
