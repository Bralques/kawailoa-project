import { NextResponse } from "next/server"
import { createLead, type LeadType } from "@/lib/leads"

export const runtime = "nodejs"

const NOTIFY_EMAIL = process.env.LEADS_NOTIFICATION_EMAIL || "ricardinho@kawailoa.com"
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Kawailoa <onboarding@resend.dev>"

async function sendNotificationEmail(params: {
  type: LeadType
  name: string
  email?: string
  phone?: string
  message?: string
  data?: Record<string, unknown>
}) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return

  const subject =
    params.type === "revendedor" ? `Novo pedido de revenda: ${params.name}` : `Novo contato: ${params.name}`

  const extraRows = Object.entries(params.data ?? {})
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([key, value]) => `<p><strong>${key}:</strong> ${Array.isArray(value) ? value.join(", ") : String(value)}</p>`)
    .join("")

  const html = `
    <h2>${subject}</h2>
    <p><strong>Nome:</strong> ${params.name}</p>
    ${params.email ? `<p><strong>Email:</strong> ${params.email}</p>` : ""}
    ${params.phone ? `<p><strong>Telefone:</strong> ${params.phone}</p>` : ""}
    ${params.message ? `<p><strong>Mensagem:</strong> ${params.message}</p>` : ""}
    ${extraRows}
    <p style="color:#888;font-size:12px">Recebido pelo site Kawailoa em ${new Date().toLocaleString("pt-BR")}</p>
  `

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM_EMAIL, to: NOTIFY_EMAIL, subject, html }),
    })
  } catch (err) {
    console.error("Failed to send lead notification email", err)
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Corpo invalido" }, { status: 400 })
  }

  const { type, name, email, phone, message, data } = body as {
    type: LeadType
    name?: string
    email?: string
    phone?: string
    message?: string
    data?: Record<string, unknown>
  }

  if (type !== "contato" && type !== "revendedor") {
    return NextResponse.json({ error: "Tipo invalido" }, { status: 400 })
  }
  if (!name) {
    return NextResponse.json({ error: "Nome obrigatorio" }, { status: 400 })
  }

  const { lead, error } = await createLead({ type, name, email, phone, message, data })
  if (error) {
    return NextResponse.json({ error }, { status: 500 })
  }

  await sendNotificationEmail({ type, name, email, phone, message, data })

  return NextResponse.json({ lead })
}
