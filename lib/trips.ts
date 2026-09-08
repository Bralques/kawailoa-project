export interface LatLng {
  lat: number
  lng: number
}

export interface TripStop {
  city: string
  state: string
  lat: number
  lng: number
  /** Distance/duration for the leg arriving at this stop (null for the origin). */
  legDistanceKm: number | null
  legDurationMin: number | null
}

export interface NearbyClient {
  id: string
  companyName: string
  tradeName: string
  city: string
  state: string
  distanceKm: number
  matchType: "exact" | "nearby"
}

export interface TripPlan {
  stops: TripStop[]
  polyline: LatLng[]
  totalDistanceKm: number
  totalDurationMin: number
  nearbyClients: NearbyClient[]
}

export type TripStatus = "planned" | "completed"

export interface Trip {
  id: string
  name: string
  originCity: string
  originState: string
  roundTrip: boolean
  stops: TripStop[]
  polyline: LatLng[]
  totalDistanceKm: number
  totalDurationMin: number
  visitedClientIds: string[]
  status: TripStatus
  createdAt: string
  completedAt: string | null
}

type TripRow = {
  id: string
  name: string
  origin_city: string
  origin_state: string
  round_trip: boolean
  stops: TripStop[]
  polyline: LatLng[] | null
  total_distance_km: number
  total_duration_min: number
  visited_client_ids: string[]
  status: TripStatus
  created_at: string
  completed_at: string | null
}

function rowToTrip(row: TripRow): Trip {
  return {
    id: row.id,
    name: row.name,
    originCity: row.origin_city,
    originState: row.origin_state,
    roundTrip: row.round_trip,
    stops: row.stops,
    polyline: row.polyline ?? [],
    totalDistanceKm: row.total_distance_km,
    totalDurationMin: row.total_duration_min,
    visitedClientIds: row.visited_client_ids ?? [],
    status: row.status,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  }
}

export async function planTrip(input: {
  originCity: string
  originState: string
  destinations: { city: string; state: string }[]
  roundTrip: boolean
  radiusKm: number
}): Promise<{ plan: TripPlan | null; error: string | null }> {
  const res = await fetch("/api/admin/trips/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { plan: null, error: json.error || "Erro ao calcular rota" }
  return { plan: json.plan as TripPlan, error: null }
}

export async function getTrips(): Promise<Trip[]> {
  const res = await fetch("/api/admin/trips")
  if (!res.ok) { console.error(await res.text()); return [] }
  const { trips } = await res.json()
  return (trips as TripRow[]).map(rowToTrip)
}

export async function saveTrip(data: {
  name: string
  originCity: string
  originState: string
  roundTrip: boolean
  stops: TripStop[]
  polyline: LatLng[]
  totalDistanceKm: number
  totalDurationMin: number
  visitedClientIds: string[]
}): Promise<{ trip: Trip | null; error: string | null }> {
  const res = await fetch("/api/admin/trips", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { trip: null, error: json.error || "Erro ao salvar viagem" }
  return { trip: rowToTrip(json.trip as TripRow), error: null }
}

export async function updateTrip(
  id: string,
  data: { status?: TripStatus; visitedClientIds?: string[] }
): Promise<{ error: string | null }> {
  const res = await fetch(`/api/admin/trips/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { error: json.error || "Erro ao atualizar viagem" }
  return { error: null }
}

export async function deleteTrip(id: string): Promise<void> {
  const res = await fetch(`/api/admin/trips/${id}`, { method: "DELETE" })
  if (!res.ok) console.error(await res.text())
}
