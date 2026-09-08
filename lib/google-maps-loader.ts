"use client"

declare global {
  interface Window {
    google?: typeof google
  }
}

let loadPromise: Promise<void> | null = null

/**
 * Loads the Google Maps JavaScript API once and caches the promise, so
 * multiple map components mounting don't inject the script multiple times.
 * The key (GOOGLE_MAPS_JS) has no NEXT_PUBLIC_ prefix, so it isn't a
 * build-time env var here — it's fetched at runtime from /api/maps-key
 * (admin-gated), separate from the server-side GOOGLE_MAPS_API_KEY used
 * for Directions/Geocoding.
 */
export function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  if (window.google?.maps) return Promise.resolve()
  if (loadPromise) return loadPromise

  loadPromise = fetch("/api/maps-key")
    .then(async (res) => {
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.key) throw new Error(json.error || "Não foi possível obter a chave do mapa")
      return json.key as string
    })
    .then(
      (key) =>
        new Promise<void>((resolve, reject) => {
          const script = document.createElement("script")
          script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async`
          script.async = true
          script.onload = () => resolve()
          script.onerror = () => reject(new Error("Falha ao carregar o Google Maps"))
          document.head.appendChild(script)
        })
    )
    .catch((err) => {
      loadPromise = null
      throw err
    })

  return loadPromise
}
