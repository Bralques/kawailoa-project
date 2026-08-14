import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: "Corpo inválido" }, { status: 400 })

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase
    .from("orders")
    .insert({
      client_id: body.clientId,
      file_url: body.fileUrl,
      file_name: body.fileName,
      original_name: body.originalName,
      description: body.description,
    })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ order: data })
}
