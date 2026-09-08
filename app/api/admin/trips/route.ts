import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase.from("trips").select("*").order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ trips: data })
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body?.name || !body?.originCity || !Array.isArray(body?.stops)) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
  }

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data, error } = await supabase
    .from("trips")
    .insert({
      name: body.name,
      origin_city: body.originCity,
      origin_state: body.originState || "",
      round_trip: body.roundTrip ?? true,
      stops: body.stops,
      polyline: body.polyline ?? [],
      total_distance_km: body.totalDistanceKm ?? 0,
      total_duration_min: body.totalDurationMin ?? 0,
      visited_client_ids: body.visitedClientIds ?? [],
    })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ trip: data })
}
