import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const { id } = await params
  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { error } = await supabase
    .from("clients")
    .update({ password_hash: null, password_set: false })
    .eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
