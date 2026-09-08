"use client"

import { useEffect, useRef, useState } from "react"
import { loadGoogleMaps } from "@/lib/google-maps-loader"
import { Loader2, MapPinOff } from "lucide-react"

interface Stop {
  city: string
  state: string
  lat: number
  lng: number
}

interface LatLng {
  lat: number
  lng: number
}

interface TripRouteMapProps {
  stops: Stop[]
  polyline: LatLng[]
  className?: string
}

export function TripRouteMap({ stops, polyline, className }: TripRouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    let cancelled = false

    loadGoogleMaps()
      .then(() => {
        if (cancelled || !containerRef.current) return
        const bounds = new google.maps.LatLngBounds()

        const map = new google.maps.Map(containerRef.current, {
          center: stops[0] ?? { lat: -22.9, lng: -47.0 },
          zoom: 8,
          disableDefaultUI: true,
          zoomControl: true,
          streetViewControl: false,
        })

        if (polyline.length > 1) {
          new google.maps.Polyline({
            path: polyline,
            geodesic: true,
            strokeColor: "#0073C9",
            strokeOpacity: 0.9,
            strokeWeight: 4,
            map,
          })
          polyline.forEach((p) => bounds.extend(p))
        }

        stops.forEach((stop, i) => {
          new google.maps.Marker({
            position: { lat: stop.lat, lng: stop.lng },
            map,
            label: { text: String(i + 1), color: "white", fontWeight: "bold", fontSize: "12px" },
            title: `${stop.city}${stop.state ? `/${stop.state}` : ""}`,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 12,
              fillColor: "#0F172A",
              fillOpacity: 1,
              strokeColor: "white",
              strokeWeight: 2,
            },
          })
          bounds.extend({ lat: stop.lat, lng: stop.lng })
        })

        if (!bounds.isEmpty()) map.fitBounds(bounds, 40)

        setStatus("ready")
      })
      .catch((err) => {
        if (cancelled) return
        setErrorMessage(err instanceof Error ? err.message : "Erro ao carregar o mapa")
        setStatus("error")
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stops, polyline])

  if (status === "error") {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-border/60 bg-muted/30 text-muted-foreground ${className ?? "h-72"}`}>
        <MapPinOff className="h-6 w-6 opacity-40" />
        <p className="text-xs px-4 text-center">{errorMessage}</p>
      </div>
    )
  }

  return (
    <div className={`relative rounded-lg overflow-hidden border border-border/60 ${className ?? "h-72"}`}>
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/30 z-10">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}
      <div ref={containerRef} className="h-full w-full" />
    </div>
  )
}
