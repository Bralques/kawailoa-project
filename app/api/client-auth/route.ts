import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { getSupabaseAdmin } from "@/lib/supabase-admin"

export const runtime = "nodejs"

type SupabaseAdminClient = ReturnType<typeof getSupabaseAdmin>

type ClientAuthRow = {
  id: string
  company_name: string
  trade_name: string | null
  cnpj: string
  active: boolean
  login_count: number
  password_hash: string | null
  password_set: boolean
}

/** Default first-access password: the first 4 digits of the client's CNPJ. */
function defaultPassword(cnpj: string): string {
  return cnpj.slice(0, 4)
}

async function findActiveClientByCnpj(supabase: SupabaseAdminClient, input: string): Promise<ClientAuthRow | null> {
  const digits = input.replace(/\D/g, "")
  let query = supabase
    .from("clients")
    .select("id, company_name, trade_name, cnpj, active, login_count, password_hash, password_set")
    .eq("active", true)

  if (digits.length === 8) {
    query = query.like("cnpj", `${digits}%`)
  } else if (digits.length >= 11) {
    query = query.eq("cnpj", digits.slice(0, 14).padStart(14, "0"))
  } else {
    return null
  }

  const { data, error } = await query.limit(1)
  if (error || !data || data.length === 0) return null
  return data[0] as ClientAuthRow
}

async function verifyPassword(client: ClientAuthRow, password: string): Promise<boolean> {
  if (!client.password_set) {
    return password === defaultPassword(client.cnpj)
  }
  if (!client.password_hash) return false
  return bcrypt.compare(password, client.password_hash)
}

export async function POST(request: Request) {
  let supabase: SupabaseAdminClient
  try {
    supabase = getSupabaseAdmin()
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erro de configuração" }, { status: 500 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Corpo inválido" }, { status: 400 })
  }

  const { action } = body as { action?: string }

  if (action === "login") {
    const { cnpj, password } = body as { cnpj?: string; password?: string }
    if (!cnpj || !password) {
      return NextResponse.json({ error: "Informe CNPJ e senha" }, { status: 400 })
    }

    const client = await findActiveClientByCnpj(supabase, cnpj)
    const invalid = () => NextResponse.json({ error: "CNPJ ou senha incorretos" }, { status: 401 })
    if (!client) return invalid()

    const valid = await verifyPassword(client, password)
    if (!valid) return invalid()

    await supabase
      .from("clients")
      .update({ last_login_at: new Date().toISOString(), login_count: (client.login_count ?? 0) + 1 })
      .eq("id", client.id)

    return NextResponse.json({
      client: { id: client.id, companyName: client.company_name, tradeName: client.trade_name },
      mustResetPassword: !client.password_set,
    })
  }

  if (action === "set-password") {
    const { clientId, currentPassword, newPassword } = body as {
      clientId?: string
      currentPassword?: string
      newPassword?: string
    }
    if (!clientId || !currentPassword || !newPassword) {
      return NextResponse.json({ error: "Preencha todos os campos" }, { status: 400 })
    }
    if (newPassword.length < 4) {
      return NextResponse.json({ error: "A nova senha precisa ter pelo menos 4 caracteres" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("clients")
      .select("id, cnpj, password_hash, password_set")
      .eq("id", clientId)
      .single()
    if (error || !data) return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 })

    const client = data as ClientAuthRow
    const allowed = await verifyPassword(client, currentPassword)
    if (!allowed) return NextResponse.json({ error: "Senha atual incorreta" }, { status: 401 })

    const hash = await bcrypt.hash(newPassword, 10)
    const { error: updateError } = await supabase
      .from("clients")
      .update({ password_hash: hash, password_set: true })
      .eq("id", clientId)
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: "Ação inválida" }, { status: 400 })
}
