import { NextResponse } from "next/server"
import { isAdminRequest } from "@/lib/admin-session"

export const runtime = "nodejs"

/**
 * Hands the browser-exposed Maps JavaScript API key to the admin's route
 * map at runtime. GOOGLE_MAPS_JS has no NEXT_PUBLIC_ prefix, so it isn't
 * inlined into the client bundle — this relay is the mechanism instead.
 * Not a secret in the usual sense (a Maps JS key is inherently visible to
 * anyone using the map; its real boundary is the HTTP-referrer restriction
 * set on the key in the Cloud Console), gated here only because the map is
 * admin-only functionality.
 */
export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  const key = process.env.GOOGLE_MAPS_JS
  if (!key) return NextResponse.json({ error: "GOOGLE_MAPS_JS não configurado no servidor" }, { status: 500 })
  return NextResponse.json({ key })
}
