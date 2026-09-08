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
 * Requires NEXT_PUBLIC_GOOGLE_MAPS_JS (a browser-exposed key, ideally
 * restricted by HTTP referrer to this site's domain(s) — separate from the
 * server-side GOOGLE_MAPS_API_KEY used for Directions/Geocoding).
 */
export function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  if (window.google?.maps) return Promise.resolve()
  if (loadPromise) return loadPromise

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_JS
  if (!key) return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_JS não configurado"))

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async`
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loadPromise = null
      reject(new Error("Falha ao carregar o Google Maps"))
    }
    document.head.appendChild(script)
  })
  return loadPromise
}
