import "server-only"

const GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"
const DIRECTIONS_URL = "https://maps.googleapis.com/maps/api/directions/json"

export interface LatLng {
  lat: number
  lng: number
}

function getApiKey(): string {
  const key = process.env.GOOGLE_MAPS_API_KEY
  if (!key) throw new Error("GOOGLE_MAPS_API_KEY não configurado no servidor")
  return key
}

export async function geocodeCity(city: string, state: string): Promise<LatLng | null> {
  const key = getApiKey()
  const address = encodeURIComponent(`${city}, ${state}, Brasil`)
  const res = await fetch(`${GEOCODE_URL}?address=${address}&region=br&key=${key}`)
  const data = await res.json()
  if (data.status !== "OK" || !data.results?.length) return null
  const loc = data.results[0].geometry.location
  return { lat: loc.lat, lng: loc.lng }
}

export interface DirectionsLeg {
  distanceMeters: number
  durationSeconds: number
  startLocation: LatLng
  endLocation: LatLng
}

export interface DirectionsResult {
  /** Indexes into the `waypoints` array passed to getOptimizedRoute, in visit order. */
  waypointOrder: number[]
  legs: DirectionsLeg[]
  overviewPolyline: string
  totalDistanceMeters: number
  totalDurationSeconds: number
}

export async function getOptimizedRoute(
  origin: string,
  destination: string,
  waypoints: string[]
): Promise<DirectionsResult> {
  const key = getApiKey()
  const params = new URLSearchParams({ origin, destination, region: "br", key })
  if (waypoints.length > 0) {
    params.set("waypoints", `optimize:true|${waypoints.join("|")}`)
  }
  const res = await fetch(`${DIRECTIONS_URL}?${params.toString()}`)
  const data = await res.json()
  if (data.status !== "OK" || !data.routes?.length) {
    const detail = data.error_message ? `: ${data.error_message}` : ""
    throw new Error(`Não foi possível calcular a rota (${data.status})${detail}`)
  }
  const route = data.routes[0]
  const legs: DirectionsLeg[] = route.legs.map((leg: {
    distance: { value: number }
    duration: { value: number }
    start_location: LatLng
    end_location: LatLng
  }) => ({
    distanceMeters: leg.distance.value,
    durationSeconds: leg.duration.value,
    startLocation: leg.start_location,
    endLocation: leg.end_location,
  }))
  return {
    waypointOrder: route.waypoint_order ?? [],
    legs,
    overviewPolyline: route.overview_polyline.points,
    totalDistanceMeters: legs.reduce((s, l) => s + l.distanceMeters, 0),
    totalDurationSeconds: legs.reduce((s, l) => s + l.durationSeconds, 0),
  }
}

/** Decodes Google's encoded polyline algorithm format into a list of points. */
export function decodePolyline(encoded: string): LatLng[] {
  let index = 0
  let lat = 0
  let lng = 0
  const points: LatLng[] = []

  while (index < encoded.length) {
    let shift = 0
    let result = 0
    let byte: number
    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    lat += result & 1 ? ~(result >> 1) : result >> 1

    shift = 0
    result = 0
    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)
    lng += result & 1 ? ~(result >> 1) : result >> 1

    points.push({ lat: lat / 1e5, lng: lng / 1e5 })
  }
  return points
}

const EARTH_RADIUS_KM = 6371

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

/**
 * Minimum distance (km) from a point to a polyline, approximated as the
 * minimum distance to any vertex. Good enough for a "is this client near
 * my driving route" check at the vertex density Google's overview
 * polyline returns.
 */
export function minDistanceToPolylineKm(point: LatLng, polyline: LatLng[]): number {
  let min = Infinity
  for (const p of polyline) {
    const d = haversineKm(point, p)
    if (d < min) min = d
  }
  return min
}
