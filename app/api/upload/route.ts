import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import path from "path"

export const runtime = "nodejs"

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024 // 20MB

function safeBaseName(name: string) {
  const base = name.replace(/\.[^/.]+$/, "")
  return base
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
}

function extFromFile(file: File) {
  const ext = path.extname(file.name || "").toLowerCase()
  if (ext) return ext
  if (file.type === "application/pdf") return ".pdf"
  if (file.type === "image/png") return ".png"
  if (file.type === "image/jpeg") return ".jpg"
  if (file.type === "image/webp") return ".webp"
  if (file.type === "image/gif") return ".gif"
  return ""
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file")
    const kind = String(formData.get("kind") || "")

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Arquivo ausente" }, { status: 400 })
    }

    if (!["image", "pdf"].includes(kind)) {
      return NextResponse.json({ error: "Tipo de upload invalido" }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: "Arquivo muito grande (max 20MB)" }, { status: 413 })
    }

    if (kind === "pdf") {
      if (file.type !== "application/pdf") {
        return NextResponse.json({ error: "Envie um PDF" }, { status: 400 })
      }
    } else {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: "Envie uma imagem" }, { status: 400 })
      }
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json({ error: "Supabase não configurado" }, { status: 500 })
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    const dir = kind === "pdf" ? "pdfs" : "images"
    const ext = extFromFile(file) || (kind === "pdf" ? ".pdf" : "")
    const base = safeBaseName(file.name || (kind === "pdf" ? "catalogo" : "imagem")) || (kind === "pdf" ? "catalogo" : "imagem")
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const fileName = `${base}-${unique}${ext}`
    const storagePath = `${dir}/${fileName}`

    const buf = Buffer.from(await file.arrayBuffer())

    const { error: uploadError } = await supabase.storage
      .from("uploads")
      .upload(storagePath, buf, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 })
    }

    const { data: publicData } = supabase.storage
      .from("uploads")
      .getPublicUrl(storagePath)

    return NextResponse.json({
      url: publicData.publicUrl,
      fileName,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro desconhecido"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
