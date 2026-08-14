"use client"

const ROLE_KEY = "kawailoa_role"
const CLIENT_ID_KEY = "kawailoa_client_id"

export type UserRole = "client" | "admin"

export type AdminLoginResult = { role: "admin" } | { error: string }

export type ClientLoginResult =
  | { role: "client"; clientId: string; clientName: string; mustResetPassword: boolean }
  | { error: string }

/**
 * Admin login — the password is verified server-side in /api/admin-auth
 * (never shipped in the client JS bundle) and, on success, the server sets
 * an httpOnly signed session cookie that gates every /api/admin/* route.
 * The localStorage flag below is only a UI convenience for routing/
 * redirects, not the real security boundary.
 */
export async function loginAdmin(password: string): Promise<AdminLoginResult> {
  if (typeof window === "undefined") return { error: "Ambiente inválido" }

  const res = await fetch("/api/admin-auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  })
  if (!res.ok) {
    const json = await res.json().catch(() => ({}))
    return { error: json.error || "Senha incorreta." }
  }

  localStorage.setItem(ROLE_KEY, "admin")
  localStorage.removeItem(CLIENT_ID_KEY)
  return { role: "admin" }
}

/**
 * Client login — requires CNPJ (8-digit raiz or full 14-digit) *and* a
 * password. Verification happens server-side in /api/client-auth so the
 * password hash never reaches the browser.
 */
export async function loginClient(cnpj: string, password: string): Promise<ClientLoginResult> {
  if (typeof window === "undefined") return { error: "Ambiente inválido" }

  const res = await fetch("/api/client-auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "login", cnpj, password }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { error: json.error || "Não foi possível entrar." }

  localStorage.setItem(ROLE_KEY, "client")
  localStorage.setItem(CLIENT_ID_KEY, json.client.id)
  return {
    role: "client",
    clientId: json.client.id,
    clientName: json.client.companyName,
    mustResetPassword: Boolean(json.mustResetPassword),
  }
}

/** Sets a new password for the logged-in client, re-verifying the current one server-side. */
export async function setClientPassword(
  clientId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ error: string | null }> {
  const res = await fetch("/api/client-auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "set-password", clientId, currentPassword, newPassword }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) return { error: json.error || "Não foi possível salvar a nova senha." }
  return { error: null }
}

export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(ROLE_KEY)
    localStorage.removeItem(CLIENT_ID_KEY)
    fetch("/api/admin-auth", { method: "DELETE" }).catch(() => {})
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
