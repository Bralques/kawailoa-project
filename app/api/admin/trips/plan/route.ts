import { NextResponse } from "next/server"
import { getSupabaseAdminSafe } from "@/lib/supabase-admin"
import { isAdminRequest } from "@/lib/admin-session"
import { getOptimizedRoute, decodePolyline, minDistanceToPolylineKm, geocodeCity } from "@/lib/geocoding"

export const runtime = "nodejs"

type CityInput = { city: string; state: string }

const DIACRITICS = /[\u0300-\u036f]/g

function normalizeCity(s: string): string {
  return s.normalize("NFD").replace(DIACRITICS, "").toLowerCase().trim()
}

function toAddress(c: CityInput): string {
  return `${c.city}, ${c.state}, Brasil`
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const body = await request.json().catch(() => null)
  const destinations: CityInput[] = body?.destinations
  if (!body?.originCity || !body?.originState || !Array.isArray(destinations) || destinations.length === 0) {
    return NextResponse.json({ error: "Informe a origem e ao menos um destino" }, { status: 400 })
  }

  const origin: CityInput = { city: body.originCity, state: body.originState }
  const roundTrip = body.roundTrip !== false
  const radiusKm = typeof body.radiusKm === "number" && body.radiusKm > 0 ? body.radiusKm : 40

  const originAddr = toAddress(origin)
  const destAddrs = destinations.map(toAddress)
  const finalDestination = roundTrip ? originAddr : destAddrs[destAddrs.length - 1]
  const waypointAddrs = roundTrip ? destAddrs : destAddrs.slice(0, -1)
  const waypointSources = roundTrip ? destinations : destinations.slice(0, -1)

  let route
  try {
    route = await getOptimizedRoute(originAddr, finalDestination, waypointAddrs)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erro ao calcular rota" }, { status: 502 })
  }

  const orderedWaypoints = route.waypointOrder.map((i) => waypointSources[i])
  const orderedDestinations = roundTrip ? orderedWaypoints : [...orderedWaypoints, destinations[destinations.length - 1]]

  const stops = [
    {
      city: origin.city,
      state: origin.state,
      lat: route.legs[0].startLocation.lat,
      lng: route.legs[0].startLocation.lng,
      legDistanceKm: null as number | null,
      legDurationMin: null as number | null,
    },
    ...orderedDestinations.map((d, i) => ({
      city: d.city,
      state: d.state,
      lat: route.legs[i].endLocation.lat,
      lng: route.legs[i].endLocation.lng,
      legDistanceKm: Math.round(route.legs[i].distanceMeters / 100) / 10,
      legDurationMin: Math.round(route.legs[i].durationSeconds / 60),
    })),
  ]
  if (roundTrip) {
    const lastLeg = route.legs[route.legs.length - 1]
    stops.push({
      city: origin.city,
      state: origin.state,
      lat: lastLeg.endLocation.lat,
      lng: lastLeg.endLocation.lng,
      legDistanceKm: Math.round(lastLeg.distanceMeters / 100) / 10,
      legDurationMin: Math.round(lastLeg.durationSeconds / 60),
    })
  }

  const polyline = decodePolyline(route.overviewPolyline)

  const supabase = getSupabaseAdminSafe()
  if (supabase instanceof NextResponse) return supabase
  const { data: clientRows, error } = await supabase
    .from("clients")
    .select("id, company_name, trade_name, city, state, lat, lng")
    .eq("active", true)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const routeCityKeys = new Set([origin, ...destinations].map((c) => normalizeCity(c.city)))

  type Row = { id: string; company_name: string; trade_name: string | null; city: string | null; state: string | null; lat: number | null; lng: number | null }
  const nearbyClients: { id: string; companyName: string; tradeName: string; city: string; state: string; distanceKm: number; matchType: "exact" | "nearby" }[] = []
  const needsGeocode: Row[] = []

  for (const c of (clientRows ?? []) as Row[]) {
    if (!c.city) continue
    if (routeCityKeys.has(normalizeCity(c.city))) {
      nearbyClients.push({ id: c.id, companyName: c.company_name, tradeName: c.trade_name ?? "", city: c.city, state: c.state ?? "", distanceKm: 0, matchType: "exact" })
      continue
    }
    if (c.lat == null || c.lng == null) {
      needsGeocode.push(c)
      continue
    }
    const dist = minDistanceToPolylineKm({ lat: c.lat, lng: c.lng }, polyline)
    if (dist <= radiusKm) {
      nearbyClients.push({ id: c.id, companyName: c.company_name, tradeName: c.trade_name ?? "", city: c.city, state: c.state ?? "", distanceKm: Math.round(dist * 10) / 10, matchType: "nearby" })
    }
  }

  // Self-healing geocode cache: resolve and persist lat/lng for clients that
  // don't have it yet, capped per request to bound latency and API cost.
  for (const c of needsGeocode.slice(0, 25)) {
    try {
      const loc = await geocodeCity(c.city!, c.state ?? "")
      if (!loc) continue
      await supabase.from("clients").update({ lat: loc.lat, lng: loc.lng }).eq("id", c.id)
      const dist = minDistanceToPolylineKm(loc, polyline)
      if (dist <= radiusKm) {
        nearbyClients.push({ id: c.id, companyName: c.company_name, tradeName: c.trade_name ?? "", city: c.city!, state: c.state ?? "", distanceKm: Math.round(dist * 10) / 10, matchType: "nearby" })
      }
    } catch {
      // Skip on geocode failure — don't fail the whole trip plan over one bad address.
    }
  }

  nearbyClients.sort((a, b) => a.distanceKm - b.distanceKm)

  return NextResponse.json({
    plan: {
      stops,
      polyline,
      totalDistanceKm: Math.round(route.totalDistanceMeters / 100) / 10,
      totalDurationMin: Math.round(route.totalDurationSeconds / 60),
      nearbyClients,
    },
  })
}
