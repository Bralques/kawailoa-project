"use client"

import { findClientByCnpj, recordClientLogin } from "./clients"

const ROLE_KEY = "kawailoa_role"
const CLIENT_ID_KEY = "kawailoa_client_id"

// Admin password — only for the Kawailoa team
const ADMIN_PASSWORD = "kaw01410"

export type UserRole = "client" | "admin"

export type LoginResult =
  | { role: "admin" }
  | { role: "client"; clientId: string; clientName: string }
  | false

/**
 * Attempts login.
 * - Admin: matches the admin password exactly.
 * - Client: matches an active client by CNPJ (8-digit raiz or full 14-digit).
 */
export async function login(credential: string): Promise<LoginResult> {
  if (typeof window === "undefined") return false

  // Admin login
  if (credential === ADMIN_PASSWORD) {
    localStorage.setItem(ROLE_KEY, "admin")
    localStorage.removeItem(CLIENT_ID_KEY)
    return { role: "admin" }
  }

  // CNPJ login
  const client = await findClientByCnpj(credential)
  if (client) {
    localStorage.setItem(ROLE_KEY, "client")
    localStorage.setItem(CLIENT_ID_KEY, client.id)
    await recordClientLogin(client.id)
    return { role: "client", clientId: client.id, clientName: client.companyName }
  }

  return false
}

export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(ROLE_KEY)
    localStorage.removeItem(CLIENT_ID_KEY)
  }
}

export function getRole(): UserRole | null {
  if (typeof window !== "undefined") {
    const role = localStorage.getItem(ROLE_KEY)
    if (role === "client" || role === "admin") return role as UserRole
  }
  return null
}

export function getClientId(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(CLIENT_ID_KEY)
  }
  return null
}

/** True for any logged-in user (client or admin) */
export function isAuthenticated(): boolean {
  return getRole() !== null
}

/** True only for the admin role */
export function isAdmin(): boolean {
  return getRole() === "admin"
}
