import "server-only"
import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!

/**
 * Service-role Supabase client — bypasses Row Level Security entirely.
 * Only ever import this from files under app/api/** (server-side routes).
 * Never expose SUPABASE_SERVICE_ROLE_KEY to client-side code.
 */
export function getSupabaseAdmin() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurado no servidor")
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

/**
 * Same as getSupabaseAdmin(), but returns a clean JSON 500 instead of
 * throwing when misconfigured, so every route gets the same error shape
 * without repeating try/catch. Usage:
 *
 *   const supabase = getSupabaseAdminSafe()
 *   if (supabase instanceof NextResponse) return supabase
 */
export function getSupabaseAdminSafe() {
  try {
    return getSupabaseAdmin()
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro de configuração" },
      { status: 500 }
    )
  }
}

// Explicitly excludes password_hash — never let it leave the server.
export const CLIENT_COLUMNS =
  "id, company_name, trade_name, cnpj, contact_name, email, phone, city, state, lat, lng, active, registered_at, last_login_at, login_count, password_set"
