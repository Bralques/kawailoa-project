import "server-only"
import crypto from "crypto"

export const ADMIN_COOKIE_NAME = "kawailoa_admin_session"
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 days

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error("ADMIN_SESSION_SECRET não configurado no servidor")
  return secret
}

export function createAdminSessionToken(): string {
  const payload = Buffer.from(JSON.stringify({ role: "admin", iat: Date.now() })).toString("base64url")
  const signature = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url")
  return `${payload}.${signature}`
}

function verifyAdminSessionToken(token: string): boolean {
  const [payload, signature] = token.split(".")
  if (!payload || !signature) return false

  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url")
  const signatureBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expected)
  if (signatureBuf.length !== expectedBuf.length) return false
  if (!crypto.timingSafeEqual(signatureBuf, expectedBuf)) return false

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { role: string; iat: number }
    if (Date.now() - data.iat > ADMIN_SESSION_MAX_AGE_SECONDS * 1000) return false
    return data.role === "admin"
  } catch {
    return false
  }
}

/** True if the incoming request carries a valid, unexpired admin session cookie. */
export function isAdminRequest(request: Request): boolean {
  const cookieHeader = request.headers.get("cookie") ?? ""
  const match = cookieHeader.match(new RegExp(`${ADMIN_COOKIE_NAME}=([^;]+)`))
  const token = match?.[1]
  if (!token) return false
  return verifyAdminSessionToken(decodeURIComponent(token))
}
