"use client"

import type React from "react"
import Image from "next/image"
import { AdminRoute } from "@/components/admin-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Upload, FileText, Trash2, ExternalLink, Plus, Package, ImageIcon,
  X, Pencil, Search, Star, Tag, Layers, SlidersHorizontal,
  Megaphone, BookOpen, Share2, Play, Palette, Link2,
  Users, UserCheck, UserX, TrendingUp, Building2, LogOut,
  ClipboardList, Download, Calendar, ChevronLeft, Menu, BarChart2, ArrowUpDown,
  Inbox, Repeat, KeyRound, Route, MapPin, CheckCircle2, Loader2,
} from "lucide-react"
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis,
} from "recharts"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { logout } from "@/lib/auth"
import {
  BRANDS, STORE_BRANDS, CATALOG_MARKETING_BRANDS, CATEGORIES, getProducts, addProduct, deleteProduct,
  updateProduct, formatPrice, type Product, type ProductVariation,
} from "@/lib/products"
import {
  getClients, addClient, updateClient, deleteClient, bulkAddClients,
  resetClientPassword, formatCnpj, maskCnpj, type Client,
} from "@/lib/clients"
import * as XLSX from "xlsx"
import {
  getMarketingMaterials, addMaterial, updateMaterial, deleteMaterial,
  MATERIAL_TYPES, type MarketingMaterial, type MaterialType,
} from "@/lib/marketing"
import {
  getCatalogs, addCatalog, updateCatalog, deleteCatalog, type CatalogItem,
} from "@/lib/catalogs"
import {
  getLeads, updateLeadStatus, deleteLead, type Lead, type LeadStatus,
} from "@/lib/leads"
import { supabase } from "@/lib/supabase"
import { getOrdersByClient, addOrder, deleteOrder, type Order } from "@/lib/orders"
import {
  planTrip, getTrips, saveTrip, updateTrip, deleteTrip,
  type Trip, type TripPlan, type TripStop, type NearbyClient,
} from "@/lib/trips"
import { TripRouteMap } from "@/components/admin/trip-route-map"
import type { LucideIcon } from "lucide-react"

// ─── Types ───────────────────────────────────────────────────────────────────

const MATERIAL_TYPE_CONFIG: Record<string, { icon: LucideIcon; color: string; bg: string }> = {
  "Fotos de Produto": { icon: ImageIcon,  color: "text-blue-600",   bg: "bg-blue-50" },
  "Campanha":         { icon: Megaphone,  color: "text-orange-600", bg: "bg-orange-50" },
  "Lookbook":         { icon: BookOpen,   color: "text-violet-600", bg: "bg-violet-50" },
  "Mídias Sociais":   { icon: Share2,     color: "text-pink-600",   bg: "bg-pink-50" },
  "Vídeos":           { icon: Play,       color: "text-green-600",  bg: "bg-green-50" },
  "Guia de Estilo":   { icon: Palette,    color: "text-teal-600",   bg: "bg-teal-50" },
  "Outros":           { icon: FileText,   color: "text-slate-600",  bg: "bg-slate-50" },
}

// ─── Component ───────────────────────────────────────────────────────────────

const ADMIN_TABS = [
  { value: "products",    label: "Produtos",     icon: Package },
  { value: "catalogs",    label: "Catálogos",    icon: FileText },
  { value: "marketing",   label: "Marketing",    icon: Megaphone },
  { value: "leads",       label: "Leads",        icon: Inbox },
  { value: "clientes",    label: "Clientes",     icon: Users },
  { value: "rotas",       label: "Rotas",        icon: Route },
  { value: "pedidos",     label: "Pedidos",      icon: ClipboardList },
  { value: "faturamento", label: "Faturamento",  icon: BarChart2 },
  { value: "giro",        label: "Balanço Ophicina", icon: Repeat },
]

const LEAD_STATUS_LABEL: Record<LeadStatus, string> = {
  novo: "Novo",
  em_andamento: "Em andamento",
  concluido: "Concluído",
}

// ─── Giro types ───────────────────────────────────────────────────────────────
interface GiroRow {
  referencia: string
  descricao: string
  loja: string
  rede: string
  marca: string
  departamento: string
  vendas: number
  entradas: number
  estoque: number
}

interface GiroGroupStat { label: string; vendas: number; entradas: number; giro: number }

function giroRatio(vendas: number, entradas: number): number {
  return entradas > 0 ? Math.min(vendas / entradas, 1) : 0
}

function groupGiro(rows: GiroRow[], keyFn: (r: GiroRow) => string): GiroGroupStat[] {
  const map = new Map<string, { vendas: number; entradas: number }>()
  for (const r of rows) {
    const k = keyFn(r) || "—"
    const cur = map.get(k) ?? { vendas: 0, entradas: 0 }
    cur.vendas += r.vendas
    cur.entradas += r.entradas
    map.set(k, cur)
  }
  return [...map.entries()]
    .map(([label, v]) => ({ label, ...v, giro: giroRatio(v.vendas, v.entradas) }))
    .sort((a, b) => b.giro - a.giro)
}

interface GiroProdutoTotalStat {
  referencia: string
  descricao: string
  vendas: number
  entradas: number
  estoque: number
  giro: number
}

function groupGiroByReferencia(rows: GiroRow[]): GiroProdutoTotalStat[] {
  const map = new Map<string, { descricao: string; vendas: number; entradas: number; estoque: number }>()
  for (const r of rows) {
    const cur = map.get(r.referencia) ?? { descricao: r.descricao, vendas: 0, entradas: 0, estoque: 0 }
    cur.vendas += r.vendas
    cur.entradas += r.entradas
    cur.estoque += r.estoque
    map.set(r.referencia, cur)
  }
  return [...map.entries()]
    .map(([referencia, v]) => ({ referencia, ...v, giro: giroRatio(v.vendas, v.entradas) }))
    .sort((a, b) => b.giro - a.giro)
}

// ─── Faturamento types ────────────────────────────────────────────────────────
interface FatRow { store: string; brands: Record<string, number>; total: number }

function parseFaturamento(file: File): Promise<{ rows: FatRow[]; brands: string[]; fileName: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Erro ao ler arquivo"))
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target?.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: "array" })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" })

        const pivot: Record<string, Record<string, number>> = {}
        const brandSet = new Set<string>()

        for (const row of raw) {
          const store = String(row["nome_clifor"] ?? "").trim()
          const brand = String(row["griffe"] ?? "").trim()
          const valRaw = row[" valor_liquido "] ?? row["valor_liquido"] ?? 0
          const val = parseFloat(String(valRaw)) || 0
          if (!store || !brand) continue
          if (!pivot[store]) pivot[store] = {}
          pivot[store][brand] = (pivot[store][brand] ?? 0) + val
          brandSet.add(brand)
        }

        const brands = [...brandSet].sort()
        const rows: FatRow[] = Object.entries(pivot)
          .map(([store, bvals]) => ({
            store,
            brands: bvals,
            total: Object.values(bvals).reduce((a, b) => a + b, 0),
          }))
          .sort((a, b) => b.total - a.total)

        resolve({ rows, brands, fileName: file.name })
      } catch (err) {
        reject(err)
      }
    }
    reader.readAsArrayBuffer(file)
  })
}

export default function AdminPage() {
  const router = useRouter()
  const [adminTab, setAdminTab] = useState("products")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileTabOpen, setMobileTabOpen] = useState(false)

  // ── Faturamento state ──────────────────────────────────────────────────────
  const [fatRows, setFatRows] = useState<FatRow[]>([])
  const [fatBrands, setFatBrands] = useState<string[]>([])
  const [fatFileName, setFatFileName] = useState("")
  const [fatSearch, setFatSearch] = useState("")
  const [fatLoading, setFatLoading] = useState(false)
  const [fatStatus, setFatStatus] = useState("")
  const [fatSortBrand, setFatSortBrand] = useState<string>("total")

  // ── Giro state ─────────────────────────────────────────────────────────────
  const [giroRows, setGiroRows] = useState<GiroRow[]>([])
  const [giroFileName, setGiroFileName] = useState("")
  const [giroLoading, setGiroLoading] = useState(false)
  const [giroStatus, setGiroStatus] = useState("")
  const [giroView, setGiroView] = useState<"rede" | "loja" | "produto" | "produtoTotal" | "estoque" | "estoqueTotal">("rede")
  const [giroSearch, setGiroSearch] = useState("")

  const handleGiroFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) { setGiroStatus("Nenhum arquivo detectado."); return }

    setGiroLoading(true)
    setGiroStatus(`Lendo ${file.name}…`)

    const reader = new FileReader()
    reader.onerror = () => {
      setGiroStatus("Erro ao ler o arquivo.")
      setGiroLoading(false)
    }

    reader.onload = async (ev) => {
      try {
        setGiroStatus("Processando planilha…")
        const data = new Uint8Array(ev.target?.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: "array" })
        const sheetName = wb.SheetNames.find((n) => n.trim().toLowerCase() === "geral") ?? wb.SheetNames[0]
        const ws = wb.Sheets[sheetName]
        const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" })

        const rows: GiroRow[] = raw
          .map((r) => ({
            referencia: String(r["referência"] ?? "").trim(),
            descricao: String(r["descrição básica"] ?? "").trim(),
            loja: String(r["nome loja"] ?? "").trim(),
            rede: String(r["grupo franqueado"] ?? "").trim(),
            marca: String(r["marca"] ?? "").trim(),
            departamento: String(r["departamento"] ?? "").trim(),
            vendas: Number(r["vendas"]) || 0,
            entradas: Number(r["entradas*"]) || 0,
            estoque: Number(r["estoque final"]) || 0,
          }))
          .filter((r) => r.referencia && r.loja)

        if (!rows.length) {
          setGiroStatus("Nenhuma linha válida encontrada. Verifique se a aba 'geral' existe no arquivo.")
          setGiroLoading(false)
          return
        }

        setGiroStatus("Salvando…")
        const payload = JSON.stringify({ rows, fileName: file.name })
        const blob = new Blob([payload], { type: "application/json" })
        await supabase.storage.from("uploads").upload("giro/data.json", blob, {
          contentType: "application/json",
          upsert: true,
        })

        setGiroRows(rows)
        setGiroFileName(file.name)
        setGiroSearch("")
        setGiroStatus("")
        setGiroLoading(false)
        e.target.value = ""
      } catch (err) {
        setGiroStatus(`Erro: ${err instanceof Error ? err.message : String(err)}`)
        setGiroLoading(false)
      }
    }

    reader.readAsArrayBuffer(file)
  }

  const giroTotalVendas = giroRows.reduce((s, r) => s + r.vendas, 0)
  const giroTotalEntradas = giroRows.reduce((s, r) => s + r.entradas, 0)
  const giroTotalEstoque = giroRows.reduce((s, r) => s + r.estoque, 0)
  const giroGeral = giroRatio(giroTotalVendas, giroTotalEntradas)

  const giroPorRede = groupGiro(giroRows, (r) => r.rede)
  const giroPorLoja = groupGiro(giroRows, (r) => r.loja)

  const giroProdutoRows = giroRows
    .filter((r) => {
      if (!giroSearch) return true
      const q = giroSearch.toLowerCase()
      return r.referencia.toLowerCase().includes(q) || r.loja.toLowerCase().includes(q) || r.descricao.toLowerCase().includes(q)
    })
    .map((r) => ({ ...r, giro: giroRatio(r.vendas, r.entradas) }))
    .sort((a, b) => (giroView === "estoque" ? b.estoque - a.estoque : b.giro - a.giro))

  const giroProdutoTotalRows = groupGiroByReferencia(giroRows)
    .filter((r) => {
      if (!giroSearch) return true
      const q = giroSearch.toLowerCase()
      return r.referencia.toLowerCase().includes(q) || r.descricao.toLowerCase().includes(q)
    })
    .sort((a, b) => (giroView === "estoqueTotal" ? b.estoque - a.estoque : b.giro - a.giro))

  const pct = (v: number) => `${(v * 100).toFixed(0)}%`

  const [giroExporting, setGiroExporting] = useState(false)

  const handleExportGiroPdf = async () => {
    setGiroExporting(true)
    try {
      const logoDataUrl = await fetch("/logo-dark.png")
        .then((r) => r.blob())
        .then(
          (blob) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => resolve(reader.result as string)
              reader.onerror = reject
              reader.readAsDataURL(blob)
            })
        )

      const doc = new jsPDF({ unit: "pt", format: "a4" })
      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 40
      const NAVY: [number, number, number] = [15, 23, 42]
      const SITE_BLUE: [number, number, number] = [0, 115, 201]
      const generatedAt = new Date().toLocaleString("pt-BR")

      // logo-dark.png is 557×448 — keep its real aspect ratio so it doesn't stretch
      const logoHeight = 34
      const logoWidth = logoHeight * (557 / 448)

      const drawHeaderFooter = (sectionTitle: string, subtitle?: string) => (data: { pageNumber: number }) => {
        doc.addImage(logoDataUrl, "PNG", margin, 24, logoWidth, logoHeight)
        doc.setFontSize(9)
        doc.setTextColor(100, 116, 139)
        doc.text(giroFileName || "Balanço Ophicina", pageWidth - margin, 34, { align: "right" })
        doc.text(generatedAt, pageWidth - margin, 46, { align: "right" })

        doc.setDrawColor(...SITE_BLUE)
        doc.setLineWidth(2)
        doc.line(margin, 72, pageWidth - margin, 72)

        doc.setFontSize(14)
        doc.setTextColor(...NAVY)
        doc.setFont("helvetica", "bold")
        doc.text(sectionTitle, margin, 94)
        doc.setFont("helvetica", "normal")

        if (subtitle && data.pageNumber === 1) {
          doc.setFontSize(9)
          doc.setTextColor(71, 85, 105)
          doc.text(subtitle, margin, 110)
        }

        doc.setFontSize(8)
        doc.setTextColor(148, 163, 184)
        doc.text(`Kawailoa · Página ${data.pageNumber}`, margin, doc.internal.pageSize.getHeight() - 20)
      }

      const resumoSubtitle = `Giro Geral: ${pct(giroGeral)}   ·   Vendas: ${giroTotalVendas.toLocaleString("pt-BR")}   ·   Entradas: ${giroTotalEntradas.toLocaleString("pt-BR")}   ·   Estoque: ${giroTotalEstoque.toLocaleString("pt-BR")}`

      // ── Page 1: Resumo + Giro por Rede ──────────────────────────────────
      autoTable(doc, {
        startY: 128,
        margin: { top: 110 },
        head: [["Rede", "Vendas", "Entradas", "Giro"]],
        body: giroPorRede.map((g) => [g.label, g.vendas.toLocaleString("pt-BR"), g.entradas.toLocaleString("pt-BR"), pct(g.giro)]),
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 9 },
        styles: { fontSize: 9 },
        didDrawPage: drawHeaderFooter("Resumo Geral · Giro por Rede", resumoSubtitle),
      })

      // ── Giro por Loja ────────────────────────────────────────────────────
      doc.addPage()
      autoTable(doc, {
        startY: 110,
        margin: { top: 110 },
        head: [["Loja", "Vendas", "Entradas", "Giro"]],
        body: giroPorLoja.map((g) => [g.label, g.vendas.toLocaleString("pt-BR"), g.entradas.toLocaleString("pt-BR"), pct(g.giro)]),
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 9 },
        styles: { fontSize: 9 },
        didDrawPage: drawHeaderFooter("Giro por Loja"),
      })

      // ── Giro por Produto (por loja) ──────────────────────────────────────
      doc.addPage()
      autoTable(doc, {
        startY: 110,
        margin: { top: 110 },
        head: [["Referência", "Descrição", "Loja", "Vendas", "Entradas", "Giro"]],
        body: [...giroRows]
          .map((r) => ({ ...r, giro: giroRatio(r.vendas, r.entradas) }))
          .sort((a, b) => b.giro - a.giro)
          .map((r) => [r.referencia, r.descricao, r.loja, r.vendas.toLocaleString("pt-BR"), r.entradas.toLocaleString("pt-BR"), pct(r.giro)]),
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8 },
        styles: { fontSize: 8 },
        didDrawPage: drawHeaderFooter("Giro por Produto"),
      })

      // ── Performance por Produto (Rede) ──────────────────────────────────
      doc.addPage()
      autoTable(doc, {
        startY: 110,
        margin: { top: 110 },
        head: [["Referência", "Descrição", "Vendas", "Entradas", "Estoque", "Giro"]],
        body: groupGiroByReferencia(giroRows).map((r) => [
          r.referencia,
          r.descricao,
          r.vendas.toLocaleString("pt-BR"),
          r.entradas.toLocaleString("pt-BR"),
          r.estoque.toLocaleString("pt-BR"),
          pct(r.giro),
        ]),
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8 },
        styles: { fontSize: 8 },
        didDrawPage: drawHeaderFooter("Performance por Produto (Rede)"),
      })

      // ── Estoque por Produto ──────────────────────────────────────────────
      doc.addPage()
      autoTable(doc, {
        startY: 110,
        margin: { top: 110 },
        head: [["Referência", "Descrição", "Loja", "Estoque"]],
        body: [...giroRows]
          .sort((a, b) => b.estoque - a.estoque)
          .map((r) => [r.referencia, r.descricao, r.loja, r.estoque.toLocaleString("pt-BR")]),
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8 },
        styles: { fontSize: 8 },
        didDrawPage: drawHeaderFooter("Estoque por Produto"),
      })

      // ── Estoque Agrupado (Rede) ───────────────────────────────────────────
      doc.addPage()
      autoTable(doc, {
        startY: 110,
        margin: { top: 110 },
        head: [["Referência", "Descrição", "Vendas", "Entradas", "Estoque", "Giro"]],
        body: [...groupGiroByReferencia(giroRows)]
          .sort((a, b) => b.estoque - a.estoque)
          .map((r) => [
            r.referencia,
            r.descricao,
            r.vendas.toLocaleString("pt-BR"),
            r.entradas.toLocaleString("pt-BR"),
            r.estoque.toLocaleString("pt-BR"),
            pct(r.giro),
          ]),
        headStyles: { fillColor: NAVY, textColor: 255, fontSize: 8 },
        styles: { fontSize: 8 },
        didDrawPage: drawHeaderFooter("Estoque Agrupado (Rede)"),
      })

      doc.save(`balanco-ophicina-${new Date().toISOString().slice(0, 10)}.pdf`)
    } catch (err) {
      alert(`Erro ao gerar PDF: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setGiroExporting(false)
    }
  }

  const handleFaturamentoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) { setFatStatus("Nenhum arquivo detectado."); return }

    setFatLoading(true)
    setFatStatus(`Lendo ${file.name}…`)

    const reader = new FileReader()

    reader.onerror = () => {
      setFatStatus("Erro ao ler o arquivo.")
      setFatLoading(false)
    }

    reader.onload = async (ev) => {
      try {
        setFatStatus("Processando planilha…")
        const data = new Uint8Array(ev.target?.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: "array" })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" })

        if (!raw.length) {
          setFatStatus("Planilha vazia ou sem dados.")
          setFatLoading(false)
          return
        }

        const pivot: Record<string, Record<string, number>> = {}
        const brandSet = new Set<string>()

        // Detect value and brand columns dynamically (handle leading/trailing spaces)
        const keys0 = Object.keys(raw[0] ?? {})
        const findKey = (candidates: string[]) =>
          keys0.find((k) => candidates.includes(k.trim().toLowerCase())) ?? ""
        const valKey  = findKey(["valor_liquido"])
        const brandKey = findKey(["griffe", "marca"])

        const parseVal = (v: unknown): number => {
          const s = String(v ?? "").replace(/R\$\s*/g, "").trim()
          if (!s) return 0
          const lastDot   = s.lastIndexOf(".")
          const lastComma = s.lastIndexOf(",")
          // US format: 1,063.62 — period is decimal separator
          if (lastDot > lastComma) return parseFloat(s.replace(/,/g, "")) || 0
          // BR format: 1.063,62 — comma is decimal separator
          if (lastComma > lastDot) return parseFloat(s.replace(/\./g, "").replace(",", ".")) || 0
          // plain integer or simple decimal like 1063.62 / already a number
          return parseFloat(s) || 0
        }

        for (const row of raw) {
          const store = String(row["nome_clifor"] ?? "").trim()
          const brand = String(brandKey ? row[brandKey] ?? "" : "").trim().toUpperCase()
          const val = parseVal(valKey ? row[valKey] : 0)
          if (!store || !brand) continue
          if (!pivot[store]) pivot[store] = {}
          pivot[store][brand] = (pivot[store][brand] ?? 0) + val
          brandSet.add(brand)
        }

        const brands = [...brandSet].sort()
        const rows: FatRow[] = Object.entries(pivot)
          .map(([store, bvals]) => ({
            store,
            brands: bvals,
            total: Object.values(bvals).reduce((a, b) => a + b, 0),
          }))
          .sort((a, b) => b.total - a.total)

        if (!rows.length) {
          const headers = Object.keys(raw[0]).join(", ")
          setFatStatus(`Nenhuma linha válida encontrada. Colunas detectadas: ${headers}`)
          setFatLoading(false)
          return
        }

        // Persist to Supabase Storage so data survives page refresh
        setFatStatus("Salvando…")
        const payload = JSON.stringify({ rows, brands, fileName: file.name })
        const blob = new Blob([payload], { type: "application/json" })
        await supabase.storage.from("uploads").upload("faturamento/data.json", blob, {
          contentType: "application/json",
          upsert: true,
        })

        setFatRows(rows)
        setFatBrands(brands)
        setFatFileName(file.name)
        setFatSearch("")
        setFatSortBrand("total")
        setFatStatus("")
        setFatLoading(false)
        e.target.value = ""
      } catch (err) {
        setFatStatus(`Erro: ${err instanceof Error ? err.message : String(err)}`)
        setFatLoading(false)
      }
    }

    reader.readAsArrayBuffer(file)
  }

  const fatFiltered = fatRows.filter((r) =>
    !fatSearch || r.store.toLowerCase().includes(fatSearch.toLowerCase())
  ).sort((a, b) => {
    if (fatSortBrand === "total") return b.total - a.total
    return (b.brands[fatSortBrand] ?? 0) - (a.brands[fatSortBrand] ?? 0)
  })

  const fatTotals = fatBrands.reduce<Record<string, number>>((acc, brand) => {
    acc[brand] = fatRows.reduce((s, r) => s + (r.brands[brand] ?? 0), 0)
    return acc
  }, {})
  const fatGrandTotal = fatRows.reduce((s, r) => s + r.total, 0)

  const brl = (v: number) => v > 0 ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }) : "—"

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  // ── Catalog state ──────────────────────────────────────────────────────────
  const [catalogs, setCatalogs] = useState<CatalogItem[]>([])
  const [editingCatalog, setEditingCatalog] = useState<CatalogItem | null>(null)
  const [selectedBrand, setSelectedBrand] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [fileUrl, setFileUrl] = useState("")
  const [fileName, setFileName] = useState("")
  const [isUploadingCatalog, setIsUploadingCatalog] = useState(false)

  // ── Product state ──────────────────────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([])
  const [productSearch, setProductSearch] = useState("")
  const [filterBrand, setFilterBrand] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterStock, setFilterStock] = useState("all")
  const [filterFeatured, setFilterFeatured] = useState("all")
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showProductForm, setShowProductForm] = useState(false)
  const [pName, setPName] = useState("")
  const [pBrand, setPBrand] = useState("")
  const [pCategory, setPCategory] = useState("")
  const [pDescription, setPDescription] = useState("")
  const [pPrice, setPPrice] = useState("")
  const [pImages, setPImages] = useState<string[]>([])
  const [isUploadingImages, setIsUploadingImages] = useState(false)
  const [pVariations, setPVariations] = useState<Omit<ProductVariation, "id">[]>([{ size: "", color: "", stock: 0 }])
  const [pFeatured, setPFeatured] = useState(false)

  // ── Marketing state ────────────────────────────────────────────────────────
  const [materials, setMaterials] = useState<MarketingMaterial[]>([])
  const [editingMaterial, setEditingMaterial] = useState<MarketingMaterial | null>(null)
  const [mBrand, setMBrand] = useState("")
  const [mType, setMType] = useState<MaterialType | "">("")
  const [mTitle, setMTitle] = useState("")
  const [mDescription, setMDescription] = useState("")
  const [mLink, setMLink] = useState("")
  const [mCollection, setMCollection] = useState("")
  const [isUploadingMaterial, setIsUploadingMaterial] = useState(false)

  // ── Leads state ────────────────────────────────────────────────────────────
  const [leads, setLeads] = useState<Lead[]>([])
  const [leadTypeFilter, setLeadTypeFilter] = useState<"all" | "contato" | "revendedor">("all")

  // ── Clients state ──────────────────────────────────────────────────────────
  const [clients, setClients] = useState<Client[]>([])
  const [clientSearch, setClientSearch] = useState("")
  const [showClientForm, setShowClientForm] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [cCompanyName, setCCompanyName] = useState("")
  const [cTradeName, setCTradeName] = useState("")
  const [cCnpj, setCCnpj] = useState("")
  const [cContactName, setCContactName] = useState("")
  const [cEmail, setCEmail] = useState("")
  const [cPhone, setCPhone] = useState("")
  const [cCity, setCCity] = useState("")
  const [cState, setCState] = useState("")
  const [cActive, setCActive] = useState(true)

  // ── Bulk import state ─────────────────────────────────────────────────────
  type ImportRow = Omit<Client, "id" | "registeredAt" | "lastLoginAt" | "loginCount" | "passwordSet" | "lat" | "lng">
  const [importRows, setImportRows] = useState<ImportRow[]>([])
  const [importFileName, setImportFileName] = useState("")
  const [importLoading, setImportLoading] = useState(false)
  const [importResult, setImportResult] = useState<{ added: number; errors: string[] } | null>(null)
  const [showImportPreview, setShowImportPreview] = useState(false)

  // ── Trips (route planner) state ──────────────────────────────────────────────
  const [trips, setTrips] = useState<Trip[]>([])
  const [tOriginCity, setTOriginCity] = useState("")
  const [tOriginState, setTOriginState] = useState("")
  const [tDestinations, setTDestinations] = useState<{ city: string; state: string }[]>([{ city: "", state: "" }])
  const [tRoundTrip, setTRoundTrip] = useState(true)
  const [tRadiusKm, setTRadiusKm] = useState(40)
  const [tPlan, setTPlan] = useState<TripPlan | null>(null)
  const [tPlanning, setTPlanning] = useState(false)
  const [tPlanError, setTPlanError] = useState<string | null>(null)
  const [tSelectedClientIds, setTSelectedClientIds] = useState<Set<string>>(new Set())
  const [tSavingName, setTSavingName] = useState(false)
  const [tTripName, setTTripName] = useState("")
  const [expandedTripId, setExpandedTripId] = useState<string | null>(null)

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ""
    if (!file) return
    setImportResult(null)
    setImportFileName(file.name)
    const reader = new FileReader()
    reader.onerror = () => alert("Erro ao ler o arquivo. Tente novamente.")
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target?.result as ArrayBuffer)
        const wb = XLSX.read(data, { type: "array" })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const raw: Record<string, string>[] = XLSX.utils.sheet_to_json(ws, { defval: "" })

        if (!raw.length) { alert("Planilha vazia ou sem dados reconhecíveis."); return }

        // Show available headers so user can debug column name issues
        const headers = Object.keys(raw[0])

        // Normalize: lowercase, remove accents and separators
        const normalize = (s: string) =>
          String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s_\-./]+/g, "")

        const colMap = (row: Record<string, string>, candidates: string[]): string => {
          const keys = Object.keys(row)
          for (const c of candidates) {
            const found = keys.find((k) => normalize(k) === normalize(c))
            if (found) return (row[found] ?? "").toString().trim()
          }
          return ""
        }

        // Auto-detect CNPJ column: any column whose values look like CNPJs (8-14 digits)
        const detectCnpjColumn = (row: Record<string, string>): string => {
          // First try known names
          const byName = colMap(row, ["cnpj", "nr_cnpj", "nrcnpj", "cnpjbasico", "cnpj basico", "nr cnpj", "nr. cnpj", "cpf cnpj", "cpfcnpj"])
          if (byName) return byName
          // Fallback: look for a column whose value contains 8+ digits
          for (const key of Object.keys(row)) {
            const digits = String(row[key] ?? "").replace(/\D/g, "")
            if (digits.length >= 8 && digits.length <= 14) return String(row[key])
          }
          return ""
        }

        const parsed: ImportRow[] = raw
          .map((row) => {
            const cnpjRaw = detectCnpjColumn(row)
            const cnpj = cnpjRaw.replace(/\D/g, "").padStart(14, "0")
            if (cnpj.replace(/0/g, "").length === 0) return null
            return {
              companyName: colMap(row, ["razao_social", "razao social", "razaosocial", "empresa", "nome empresa", "company"]) || cnpj,
              tradeName: colMap(row, ["cliente_atacado", "nome fantasia", "nomefantasia", "fantasia", "trade name"]),
              cnpj,
              contactName: colMap(row, ["contato", "responsavel", "nome contato", "contact"]),
              email: colMap(row, ["email", "e-mail", "mail"]),
              phone: colMap(row, ["telefone", "celular", "fone", "phone", "whatsapp"]),
              city: colMap(row, ["cidade", "municipio", "município", "city"]),
              state: colMap(row, ["uf", "estado", "state"]).slice(0, 2).toUpperCase(),
              active: true,
            } satisfies ImportRow
          })
          .filter(Boolean) as ImportRow[]

        if (!parsed.length) {
          alert(
            `Nenhuma linha com CNPJ válido encontrada.\n\nColunas detectadas na planilha:\n${headers.join(", ")}\n\nVerifique se o arquivo está correto.`
          )
          return
        }

        setImportRows(parsed)
        setShowImportPreview(true)
      } catch (err) {
        alert(`Erro ao processar o arquivo: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    reader.readAsArrayBuffer(file)
  }

  const handleConfirmImport = async () => {
    if (!importRows.length) return
    setImportLoading(true)
    const result = await bulkAddClients(importRows)
    setImportResult(result)
    setImportLoading(false)
    setShowImportPreview(false)
    setImportRows([])
    setImportFileName("")
    // Refresh client list
    getClients().then(setClients)
  }

  // ── Orders state ──────────────────────────────────────────────────────────
  const [selectedOrderClient, setSelectedOrderClient] = useState<Client | null>(null)
  const [clientOrders, setClientOrders] = useState<Order[]>([])
  const [isUploadingOrder, setIsUploadingOrder] = useState(false)
  const [orderDescription, setOrderDescription] = useState("")
  const [orderClientSearch, setOrderClientSearch] = useState("")

  // ── Init ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      const [cats, prods, mats, cls, lds, trps] = await Promise.all([
        getCatalogs(),
        getProducts(),
        getMarketingMaterials(),
        getClients(),
        getLeads(),
        getTrips(),
      ])
      setCatalogs(cats)
      setProducts(prods)
      setMaterials(mats)
      setClients(cls)
      setLeads(lds)
      setTrips(trps)

      // Load persisted faturamento data
      const { data: fatFile } = await supabase.storage.from("uploads").download("faturamento/data.json")
      if (fatFile) {
        try {
          const text = await fatFile.text()
          const { rows, brands, fileName } = JSON.parse(text)
          setFatRows(rows)
          setFatBrands(brands)
          setFatFileName(fileName)
        } catch {
          // corrupted file — ignore, user can re-upload
        }
      }

      // Load persisted giro data
      const { data: giroFile } = await supabase.storage.from("uploads").download("giro/data.json")
      if (giroFile) {
        try {
          const text = await giroFile.text()
          const { rows, fileName } = JSON.parse(text)
          setGiroRows(rows)
          setGiroFileName(fileName)
        } catch {
          // corrupted file — ignore, user can re-upload
        }
      }
    }
    load()
  }, [])

  // ── Catalog handlers ───────────────────────────────────────────────────────
  const uploadFile = async (kind: "image" | "pdf" | "file", file: File) => {
    const MAX = 50 * 1024 * 1024
    if (file.size > MAX) throw new Error("Arquivo muito grande (max 50MB)")

    const dir = kind === "pdf" ? "pdfs" : kind === "image" ? "images" : "marketing"
    const ext = file.name.includes(".") ? file.name.split(".").pop() : kind === "pdf" ? "pdf" : kind === "image" ? "jpg" : "bin"
    const base = file.name
      .replace(/\.[^/.]+$/, "")
      .normalize("NFKD")
      .replace(/[^\w.-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || kind
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const fileName = `${base}-${unique}.${ext}`
    const storagePath = `${dir}/${fileName}`

    const { error } = await supabase.storage
      .from("uploads")
      .upload(storagePath, file, { contentType: file.type, upsert: false })

    if (error) throw new Error(error.message)

    const { data: pub } = supabase.storage.from("uploads").getPublicUrl(storagePath)
    return { url: pub.publicUrl, fileName, originalName: file.name }
  }

  const handleCatalogFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ""
    if (!file) return
    setIsUploadingCatalog(true)
    try {
      const up = await uploadFile("pdf", file)
      setFileUrl(up.url); setFileName(file.name)
    } catch (err) { alert(err instanceof Error ? err.message : "Falha no upload") }
    finally { setIsUploadingCatalog(false) }
  }

  const handleMaterialFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ""
    if (!file) return
    setIsUploadingMaterial(true)
    try {
      const up = await uploadFile("file", file)
      setMLink(up.url)
      if (!mTitle) setMTitle(file.name.replace(/\.[^/.]+$/, ""))
    } catch (err) { alert(err instanceof Error ? err.message : "Falha no upload") }
    finally { setIsUploadingMaterial(false) }
  }

  const resetCatalogForm = () => {
    setEditingCatalog(null)
    setSelectedBrand(""); setTitle(""); setDescription(""); setFileUrl(""); setFileName("")
  }

  const loadCatalogForEdit = (catalog: CatalogItem) => {
    setEditingCatalog(catalog)
    setSelectedBrand(catalog.brand)
    setTitle(catalog.title)
    setDescription(catalog.description)
    setFileUrl(catalog.fileUrl)
    setFileName(catalog.fileName)
  }

  const handleAddCatalog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBrand || !title || !fileUrl || !fileName) { alert("Preencha todos os campos obrigatórios"); return }

    if (editingCatalog) {
      await updateCatalog(editingCatalog.id, { brand: selectedBrand, title, description, fileUrl, fileName })
      setCatalogs(await getCatalogs())
      resetCatalogForm()
      alert("Catálogo atualizado com sucesso!")
      return
    }

    await addCatalog({ brand: selectedBrand, title, description, fileUrl, fileName })
    setCatalogs(await getCatalogs())
    resetCatalogForm()
    alert("Catálogo adicionado com sucesso!")
  }

  const handleDeleteCatalog = async (id: string) => {
    if (confirm("Remover este catálogo?")) {
      await deleteCatalog(id)
      setCatalogs(await getCatalogs())
    }
  }

  // ── Product handlers ───────────────────────────────────────────────────────
  const resetProductForm = () => {
    setPName(""); setPBrand(""); setPCategory(""); setPDescription(""); setPPrice("")
    setPImages([]); setPVariations([{ size: "", color: "", stock: 0 }])
    setPFeatured(false); setEditingProduct(null); setShowProductForm(false)
  }

  const loadProductForEdit = (product: Product) => {
    setPName(product.name); setPBrand(product.brand); setPCategory(product.category)
    setPDescription(product.description); setPPrice(product.price.toString())
    setPImages(product.images); setPVariations(product.variations.map((v) => ({ size: v.size, color: v.color, stock: v.stock })))
    setPFeatured(product.featured); setEditingProduct(product); setShowProductForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pName || !pBrand || !pCategory || !pPrice) { alert("Preencha todos os campos obrigatórios"); return }
    const validImages = pImages.filter((img) => img.trim() !== "")
    const validVariations = pVariations.filter((v) => v.size.trim() !== "" || v.color.trim() !== "").map((v) => ({ ...v, id: Date.now().toString() + Math.random().toString(36).substring(2, 9) }))
    if (validVariations.length === 0) { alert("Adicione pelo menos uma variação (tamanho/cor)"); return }
    const payload = { name: pName, brand: pBrand, category: pCategory, description: pDescription, price: parseFloat(pPrice), images: validImages, variations: validVariations, featured: pFeatured }
    if (editingProduct) { await updateProduct(editingProduct.id, payload) } else { await addProduct(payload) }
    setProducts(await getProducts()); resetProductForm()
    alert(editingProduct ? "Produto atualizado!" : "Produto adicionado!")
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Remover este produto?")) { await deleteProduct(id); setProducts(await getProducts()) }
  }

  const handleProductImagesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []); e.target.value = ""
    if (files.length === 0) return
    setIsUploadingImages(true)
    try {
      const urls: string[] = []
      for (const file of files) { const up = await uploadFile("image", file); urls.push(up.url) }
      setPImages((prev) => [...prev, ...urls])
    } catch (err) { alert(err instanceof Error ? err.message : "Falha no upload") }
    finally { setIsUploadingImages(false) }
  }

  const removeImage = (index: number) => setPImages((prev) => prev.filter((_, i) => i !== index))
  const addVariationField = () => setPVariations([...pVariations, { size: "", color: "", stock: 0 }])
  const removeVariationField = (index: number) => setPVariations(pVariations.filter((_, i) => i !== index))
  const updateVariationField = (index: number, field: keyof Omit<ProductVariation, "id">, value: string | number) => {
    const updated = [...pVariations]; updated[index] = { ...updated[index], [field]: value }; setPVariations(updated)
  }

  const filteredProducts = products.filter((p) => {
    const totalStock = p.variations.reduce((s, v) => s + v.stock, 0)
    const matchesSearch = !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.brand.toLowerCase().includes(productSearch.toLowerCase()) || p.category.toLowerCase().includes(productSearch.toLowerCase())
    const matchesBrand = filterBrand === "all" || p.brand === filterBrand
    const matchesCategory = filterCategory === "all" || p.category === filterCategory
    const matchesStock = filterStock === "all" || (filterStock === "in-stock" && totalStock > 0) || (filterStock === "out-of-stock" && totalStock === 0) || (filterStock === "low-stock" && totalStock > 0 && totalStock <= 5)
    const matchesFeatured = filterFeatured === "all" || (filterFeatured === "yes" && p.featured) || (filterFeatured === "no" && !p.featured)
    return matchesSearch && matchesBrand && matchesCategory && matchesStock && matchesFeatured
  })

  const activeFiltersCount = [filterBrand !== "all", filterCategory !== "all", filterStock !== "all", filterFeatured !== "all", !!productSearch].filter(Boolean).length
  const clearFilters = () => { setProductSearch(""); setFilterBrand("all"); setFilterCategory("all"); setFilterStock("all"); setFilterFeatured("all") }

  // ── Marketing handlers ─────────────────────────────────────────────────────
  const resetMaterialForm = () => {
    setEditingMaterial(null)
    setMBrand(""); setMType(""); setMTitle(""); setMDescription(""); setMLink(""); setMCollection("")
  }

  const loadMaterialForEdit = (m: MarketingMaterial) => {
    setEditingMaterial(m)
    setMBrand(m.brand); setMType(m.type); setMTitle(m.title)
    setMDescription(m.description); setMLink(m.link); setMCollection(m.collection)
  }

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mBrand || !mType || !mTitle || !mLink) { alert("Preencha marca, tipo, título e link"); return }
    if (editingMaterial) {
      await updateMaterial(editingMaterial.id, { brand: mBrand, type: mType as MaterialType, title: mTitle, description: mDescription, link: mLink, collection: mCollection })
    } else {
      await addMaterial({ brand: mBrand, type: mType as MaterialType, title: mTitle, description: mDescription, link: mLink, collection: mCollection })
    }
    setMaterials(await getMarketingMaterials()); resetMaterialForm()
  }

  const handleDeleteMaterial = async (id: string) => {
    if (confirm("Remover este material?")) { await deleteMaterial(id); setMaterials(await getMarketingMaterials()) }
  }

  const materialsByBrand = CATALOG_MARKETING_BRANDS.map((brand) => ({ brand, items: materials.filter((m) => m.brand === brand) }))

  // ── Leads handlers ─────────────────────────────────────────────────────────
  const handleLeadStatusChange = async (id: string, status: LeadStatus) => {
    await updateLeadStatus(id, status)
    setLeads(await getLeads())
  }

  const handleDeleteLead = async (id: string) => {
    if (confirm("Remover este lead?")) { await deleteLead(id); setLeads(await getLeads()) }
  }

  const filteredLeads = leads.filter((l) => leadTypeFilter === "all" || l.type === leadTypeFilter)

  // ── Client handlers ────────────────────────────────────────────────────────
  const resetClientForm = () => {
    setCCompanyName(""); setCTradeName(""); setCCnpj(""); setCContactName(""); setCEmail(""); setCPhone("")
    setCCity(""); setCState(""); setCActive(true); setEditingClient(null); setShowClientForm(false)
  }

  const loadClientForEdit = (client: Client) => {
    setCCompanyName(client.companyName); setCTradeName(client.tradeName); setCCnpj(formatCnpj(client.cnpj))
    setCContactName(client.contactName); setCEmail(client.email); setCPhone(client.phone)
    setCCity(client.city); setCState(client.state)
    setCActive(client.active); setEditingClient(client); setShowClientForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault()
    const digits = cCnpj.replace(/\D/g, "")
    if (!cCompanyName || digits.length < 8) { alert("Razão Social e CNPJ são obrigatórios (mínimo 8 dígitos)"); return }
    const payload = { companyName: cCompanyName, tradeName: cTradeName, cnpj: digits.padStart(14, "0"), contactName: cContactName, email: cEmail, phone: cPhone, city: cCity, state: cState.slice(0, 2).toUpperCase(), active: cActive }
    if (editingClient) {
      const { error } = await updateClient(editingClient.id, payload)
      if (error) { alert(`Erro ao atualizar cliente: ${error}`); return }
    } else {
      const { error } = await addClient(payload)
      if (error) { alert(`Erro ao cadastrar cliente: ${error}`); return }
    }
    setClients(await getClients()); resetClientForm()
    alert(editingClient ? "Cliente atualizado!" : "Cliente cadastrado!")
  }

  const handleDeleteClient = async (id: string) => {
    if (confirm("Remover este cliente? Ele não poderá mais fazer login.")) { await deleteClient(id); setClients(await getClients()) }
  }

  const handleToggleClientStatus = async (id: string, active: boolean) => {
    await updateClient(id, { active }); setClients(await getClients())
  }

  const handleResetClientPassword = async (id: string) => {
    if (!confirm("Resetar a senha deste cliente? Ele voltará a usar os 4 primeiros dígitos do CNPJ como senha até definir uma nova.")) return
    const { error } = await resetClientPassword(id)
    if (error) { alert(`Erro ao resetar senha: ${error}`); return }
    setClients(await getClients())
  }

  const filteredClients = clients.filter((c) => {
    if (!clientSearch) return true
    const q = clientSearch.toLowerCase()
    const digits = clientSearch.replace(/\D/g, "")
    return (
      c.companyName.toLowerCase().includes(q) ||
      c.tradeName.toLowerCase().includes(q) ||
      c.contactName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (digits && c.cnpj.includes(digits))
    )
  })

  // Client metrics
  const activeClients   = clients.filter((c) => c.active).length
  const inactiveClients = clients.filter((c) => !c.active).length
  const thisMonthStart  = new Date(); thisMonthStart.setDate(1); thisMonthStart.setHours(0, 0, 0, 0)
  const loginsThisMonth = clients.filter((c) => c.lastLoginAt && new Date(c.lastLoginAt) >= thisMonthStart).length

  const catalogsByBrand = CATALOG_MARKETING_BRANDS.map((brand) => ({ brand, items: catalogs.filter((c) => c.brand === brand) }))

  // ── Trips (route planner) handlers ───────────────────────────────────────────
  const resetTripPlanner = () => {
    setTOriginCity(""); setTOriginState(""); setTDestinations([{ city: "", state: "" }])
    setTRoundTrip(true); setTRadiusKm(40); setTPlan(null); setTPlanError(null)
    setTSelectedClientIds(new Set()); setTTripName("")
  }

  const handleAddDestinationRow = () => setTDestinations((rows) => [...rows, { city: "", state: "" }])
  const handleRemoveDestinationRow = (index: number) =>
    setTDestinations((rows) => rows.filter((_, i) => i !== index))
  const handleDestinationChange = (index: number, field: "city" | "state", value: string) =>
    setTDestinations((rows) =>
      rows.map((row, i) => (i === index ? { ...row, [field]: field === "state" ? value.slice(0, 2).toUpperCase() : value } : row))
    )

  const handlePlanTrip = async () => {
    const destinations = tDestinations.filter((d) => d.city.trim() && d.state.trim())
    if (!tOriginCity.trim() || !tOriginState.trim() || destinations.length === 0) {
      alert("Informe a cidade/UF de origem e ao menos um destino")
      return
    }
    setTPlanning(true); setTPlanError(null); setTPlan(null); setTSelectedClientIds(new Set())
    const { plan, error } = await planTrip({
      originCity: tOriginCity.trim(),
      originState: tOriginState.trim(),
      destinations: destinations.map((d) => ({ city: d.city.trim(), state: d.state.trim() })),
      roundTrip: tRoundTrip,
      radiusKm: tRadiusKm,
    })
    setTPlanning(false)
    if (error) { setTPlanError(error); return }
    setTPlan(plan)
    setTTripName(`${tOriginCity} → ${destinations.map((d) => d.city).join(", ")}`)
  }

  const toggleSelectedClient = (id: string) => {
    setTSelectedClientIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  const handleSaveTrip = async () => {
    if (!tPlan) return
    if (!tTripName.trim()) { alert("Dê um nome para a viagem"); return }
    setTSavingName(true)
    const { error } = await saveTrip({
      name: tTripName.trim(),
      originCity: tOriginCity.trim(),
      originState: tOriginState.trim(),
      roundTrip: tRoundTrip,
      stops: tPlan.stops,
      polyline: tPlan.polyline,
      totalDistanceKm: tPlan.totalDistanceKm,
      totalDurationMin: tPlan.totalDurationMin,
      visitedClientIds: Array.from(tSelectedClientIds),
    })
    setTSavingName(false)
    if (error) { alert(`Erro ao salvar viagem: ${error}`); return }
    setTrips(await getTrips())
    resetTripPlanner()
    alert("Viagem salva!")
  }

  const handleMarkTripStatus = async (id: string, status: "planned" | "completed") => {
    await updateTrip(id, { status }); setTrips(await getTrips())
  }

  const handleDeleteTrip = async (id: string) => {
    if (confirm("Remover esta viagem do histórico?")) { await deleteTrip(id); setTrips(await getTrips()) }
  }

  const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60)
    const m = Math.round(minutes % 60)
    return h > 0 ? `${h}h${m > 0 ? ` ${m}min` : ""}` : `${m}min`
  }

  // ── Orders handlers ────────────────────────────────────────────────────────
  const selectOrderClient = async (client: Client) => {
    setSelectedOrderClient(client)
    setOrderDescription("")
    const orders = await getOrdersByClient(client.id)
    setClientOrders(orders)
  }

  const handleOrderFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ""
    if (!file || !selectedOrderClient) return
    setIsUploadingOrder(true)
    try {
      const ext = file.name.includes(".") ? file.name.split(".").pop() : "pdf"
      const base = file.name.replace(/\.[^/.]+$/, "").normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "pedido"
      const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const fileName = `${base}-${unique}.${ext}`
      const storagePath = `pedidos/${fileName}`

      const { error: uploadError } = await supabase.storage.from("uploads").upload(storagePath, file, { contentType: file.type, upsert: false })
      if (uploadError) throw new Error(uploadError.message)

      const { data: pub } = supabase.storage.from("uploads").getPublicUrl(storagePath)

      const { error } = await addOrder({
        clientId: selectedOrderClient.id,
        fileUrl: pub.publicUrl,
        fileName: orderDescription || file.name,
        originalName: file.name,
        description: orderDescription,
      })
      if (error) throw new Error(error)

      setClientOrders(await getOrdersByClient(selectedOrderClient.id))
      setOrderDescription("")
      alert("Pedido enviado com sucesso!")
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro no upload")
    } finally {
      setIsUploadingOrder(false)
    }
  }

  const handleDeleteOrder = async (id: string) => {
    if (!confirm("Remover este pedido?")) return
    await deleteOrder(id)
    if (selectedOrderClient) setClientOrders(await getOrdersByClient(selectedOrderClient.id))
  }

  const filteredOrderClients = clients.filter((c) => {
    if (!orderClientSearch) return true
    const q = orderClientSearch.toLowerCase()
    const digits = orderClientSearch.replace(/\D/g, "")
    return (
      c.companyName.toLowerCase().includes(q) ||
      c.tradeName.toLowerCase().includes(q) ||
      c.contactName.toLowerCase().includes(q) ||
      (digits && c.cnpj.includes(digits))
    )
  })

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <AdminRoute>
      <div className="min-h-screen bg-[#F8F9FA]">

        {/* Header */}
        <header className="border-b border-border/40 bg-white sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
              <Image src="/logo-dark.png" alt="Kawailoa" width={110} height={40} className="h-9 w-auto object-contain" priority />
              <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border/60">Admin</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Desktop nav links */}
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild><Link href="/catalogs">Catálogos</Link></Button>
                <Button variant="ghost" size="sm" asChild><Link href="/marketing">Marketing</Link></Button>
                <Button variant="ghost" size="sm" asChild><Link href="/pronta-entrega/produtos">Loja</Link></Button>
                <Button variant="outline" size="sm" asChild><Link href="/">← Site</Link></Button>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline ml-1.5">Sair</span>
              </Button>
              {/* Mobile hamburger */}
              <button
                className="sm:hidden h-8 w-8 flex items-center justify-center rounded-lg border border-border/60 bg-muted text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => { setMobileMenuOpen((v) => !v); setMobileTabOpen(false) }}
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {/* Mobile nav dropdown */}
          {mobileMenuOpen && (
            <div className="sm:hidden border-t border-border/40 bg-white">
              {[
                { label: "Ver Catálogos", href: "/catalogs" },
                { label: "Ver Marketing", href: "/marketing" },
                { label: "Ver Loja",      href: "/pronta-entrega/produtos" },
                { label: "← Voltar ao Site", href: "/" },
              ].map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-5 py-3.5 text-sm font-medium border-b border-border/40 last:border-0 text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              ))}
            </div>
          )}
        </header>

        <main className="max-w-7xl mx-auto py-8 px-4 md:px-6">
          <Tabs value={adminTab} onValueChange={setAdminTab} className="w-full">
            {/* Desktop tab bar */}
            <TabsList className="hidden sm:flex mb-8 bg-white border border-border/60 shadow-sm p-1 h-auto gap-1">
              {ADMIN_TABS.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className="gap-2 data-[state=active]:bg-[#0F172A] data-[state=active]:text-white rounded-md px-4 py-2">
                  <Icon className="h-4 w-4" />{label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Mobile tab picker */}
            <div className="sm:hidden mb-6">
              <button
                onClick={() => setMobileTabOpen((v) => !v)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-border/60 bg-white shadow-sm text-sm font-semibold text-[#0F172A]"
              >
                <span className="flex items-center gap-2">
                  {(() => { const t = ADMIN_TABS.find((t) => t.value === adminTab)!; return <><t.icon className="h-4 w-4" />{t.label}</> })()}
                </span>
                <Menu className="h-4 w-4 text-muted-foreground" />
              </button>
              {mobileTabOpen && (
                <div className="mt-1 rounded-xl border border-border/60 bg-white shadow-lg overflow-hidden">
                  {ADMIN_TABS.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => { setAdminTab(value); setMobileTabOpen(false) }}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium border-b border-border/40 last:border-0 transition-colors ${
                        adminTab === value
                          ? "bg-[#0F172A] text-white"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />{label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ═══════════════════════════════════════════════════════════════
                PRODUTOS TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="products">
              {showProductForm ? (
                <div className="mb-10">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-[#0F172A]">{editingProduct ? "Editar produto" : "Novo produto"}</h2>
                      <p className="text-sm text-muted-foreground mt-0.5">{editingProduct ? "Atualize as informações abaixo" : "Preencha as informações do produto"}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={resetProductForm}>Cancelar</Button>
                  </div>

                  <form onSubmit={handleSaveProduct}>
                    <div className="grid grid-cols-1 xl:grid-cols-[1fr_296px] gap-5">
                      {/* Main column */}
                      <div className="space-y-5">
                        <Card className="border-border/60 shadow-sm">
                          <CardHeader className="pb-2 pt-5 px-5"><CardTitle className="text-sm font-semibold text-[#0F172A]">Informações do produto</CardTitle></CardHeader>
                          <CardContent className="px-5 pb-5 space-y-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Nome do Produto <span className="text-destructive">*</span></Label>
                              <Input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Ex: Camiseta Volcom Stone" className="h-10" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Descrição</Label>
                              <Textarea value={pDescription} onChange={(e) => setPDescription(e.target.value)} placeholder="Descreva o produto..." rows={3} className="resize-none" />
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-sm">
                          <CardHeader className="pb-2 pt-5 px-5">
                            <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2"><ImageIcon className="h-4 w-4" />Imagens</CardTitle>
                            <CardDescription className="text-xs">PNG, JPG ou WebP.</CardDescription>
                          </CardHeader>
                          <CardContent className="px-5 pb-5 space-y-4">
                            <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all ${isUploadingImages ? "opacity-50 cursor-not-allowed border-border" : "border-border hover:border-primary/50 hover:bg-primary/5"}`}>
                              <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                                <Upload className="h-6 w-6" />
                                <span className="text-sm font-medium">Clique ou arraste para enviar</span>
                                <span className="text-xs opacity-70">PNG, JPG, WebP</span>
                              </div>
                              <input type="file" accept="image/*" multiple onChange={handleProductImagesChange} disabled={isUploadingImages} className="hidden" />
                            </label>
                            {isUploadingImages && <p className="text-xs text-primary animate-pulse flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary inline-block animate-bounce" />Enviando imagens...</p>}
                            {pImages.length > 0 && (
                              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                                {pImages.map((src, i) => (
                                  <div key={`${src}-${i}`} className="relative rounded-lg overflow-hidden border bg-muted aspect-square">
                                    <img src={src} alt={`Imagem ${i + 1}`} className="h-full w-full object-cover" />
                                    <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"><X className="h-3 w-3" /></button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-sm">
                          <CardHeader className="pb-2 pt-5 px-5">
                            <div className="flex items-center justify-between">
                              <div>
                                <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2"><Layers className="h-4 w-4" />Variações</CardTitle>
                                <CardDescription className="text-xs mt-0.5">Tamanho, cor e estoque por variação.</CardDescription>
                              </div>
                              <Button type="button" variant="outline" size="sm" onClick={addVariationField} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" />Adicionar</Button>
                            </div>
                          </CardHeader>
                          <CardContent className="px-5 pb-5">
                            <div className="rounded-lg border border-border/60 overflow-hidden">
                              <div className="grid grid-cols-[1fr_1fr_88px_36px] bg-muted/60 px-3 py-2 gap-2 border-b border-border/60">
                                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Tamanho</span>
                                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Cor</span>
                                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Estoque</span>
                                <span />
                              </div>
                              {pVariations.map((v, i) => (
                                <div key={i} className="grid grid-cols-[1fr_1fr_88px_36px] gap-2 px-3 py-2 border-t border-border/40 last:border-0 items-center">
                                  <Input value={v.size} onChange={(e) => updateVariationField(i, "size", e.target.value)} placeholder="P, M, G…" className="h-8 text-sm" />
                                  <Input value={v.color} onChange={(e) => updateVariationField(i, "color", e.target.value)} placeholder="Preto…" className="h-8 text-sm" />
                                  <Input type="number" value={v.stock} onChange={(e) => updateVariationField(i, "stock", parseInt(e.target.value) || 0)} placeholder="0" className="h-8 text-sm" />
                                  {pVariations.length > 1 ? (
                                    <button type="button" onClick={() => removeVariationField(i)} className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><X className="h-3.5 w-3.5" /></button>
                                  ) : <div />}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Sidebar */}
                      <div className="space-y-4">
                        <Card className="border-border/60 shadow-sm">
                          <CardHeader className="pb-2 pt-5 px-5"><CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2"><Star className="h-4 w-4" />Status</CardTitle></CardHeader>
                          <CardContent className="px-5 pb-5">
                            <div className="flex items-center justify-between gap-3 py-1">
                              <div><p className="text-sm font-medium text-[#0F172A]">Produto em Destaque</p><p className="text-xs text-muted-foreground mt-0.5">Exibido na homepage</p></div>
                              <Switch checked={pFeatured} onCheckedChange={setPFeatured} />
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-sm">
                          <CardHeader className="pb-2 pt-5 px-5"><CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2"><Tag className="h-4 w-4" />Organização</CardTitle></CardHeader>
                          <CardContent className="px-5 pb-5 space-y-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Preço (R$) <span className="text-destructive">*</span></Label>
                              <Input type="number" step="0.01" value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="99.90" className="h-9" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Marca <span className="text-destructive">*</span></Label>
                              <Select value={pBrand} onValueChange={setPBrand}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{STORE_BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Categoria <span className="text-destructive">*</span></Label>
                              <Select value={pCategory} onValueChange={setPCategory}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                            </div>
                          </CardContent>
                        </Card>

                        <div className="space-y-2">
                          <Button type="submit" className="w-full bg-linear-to-r from-[#22D3EE] to-[#60A5FA] text-white font-semibold shadow-sm">{editingProduct ? "Salvar alterações" : "Adicionar produto"}</Button>
                          <Button type="button" variant="outline" className="w-full" onClick={resetProductForm}>Cancelar</Button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="mb-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#0F172A]">Produtos · Pronta Entrega</h2>
                      <p className="text-sm text-muted-foreground">{filteredProducts.length === products.length ? `${products.length} produto${products.length !== 1 ? "s" : ""} cadastrado${products.length !== 1 ? "s" : ""}` : `${filteredProducts.length} de ${products.length} produto${products.length !== 1 ? "s" : ""}`}</p>
                    </div>
                    <Button onClick={() => { resetProductForm(); setShowProductForm(true) }} className="bg-[#0F172A] hover:bg-[#1E293B] text-white shrink-0 w-full sm:w-auto"><Plus className="h-4 w-4 mr-2" />Novo Produto</Button>
                  </div>

                  {/* Filter bar */}
                  <div className="rounded-xl border border-border/60 bg-white shadow-sm p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Filtros</span>
                      {activeFiltersCount > 0 && <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">{activeFiltersCount}</span>}
                      {activeFiltersCount > 0 && <button type="button" onClick={clearFilters} className="ml-auto text-xs text-muted-foreground hover:text-destructive transition-colors font-medium">Limpar filtros</button>}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="relative sm:col-span-2 lg:col-span-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" /><Input placeholder="Buscar nome, marca..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} className="pl-8 h-9 text-sm" /></div>
                      <Select value={filterBrand} onValueChange={setFilterBrand}><SelectTrigger className={`h-9 text-sm ${filterBrand !== "all" ? "border-primary/60 bg-primary/5 text-primary font-medium" : ""}`}><SelectValue placeholder="Todas as marcas" /></SelectTrigger><SelectContent><SelectItem value="all">Todas as marcas</SelectItem>{STORE_BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select>
                      <Select value={filterCategory} onValueChange={setFilterCategory}><SelectTrigger className={`h-9 text-sm ${filterCategory !== "all" ? "border-primary/60 bg-primary/5 text-primary font-medium" : ""}`}><SelectValue placeholder="Todas as categorias" /></SelectTrigger><SelectContent><SelectItem value="all">Todas as categorias</SelectItem>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                      <Select value={filterStock} onValueChange={setFilterStock}><SelectTrigger className={`h-9 text-sm ${filterStock !== "all" ? "border-primary/60 bg-primary/5 text-primary font-medium" : ""}`}><SelectValue placeholder="Estoque" /></SelectTrigger><SelectContent><SelectItem value="all">Todo estoque</SelectItem><SelectItem value="in-stock">Com estoque</SelectItem><SelectItem value="low-stock">Estoque baixo (≤ 5)</SelectItem><SelectItem value="out-of-stock">Sem estoque</SelectItem></SelectContent></Select>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center rounded-lg border border-border/60 overflow-hidden text-xs font-medium">
                        {[{ value: "all", label: "Todos" }, { value: "yes", label: "⭐ Destaque" }, { value: "no", label: "Sem destaque" }].map((opt) => (
                          <button key={opt.value} type="button" onClick={() => setFilterFeatured(opt.value)} className={`px-3 py-1.5 transition-colors border-r border-border/60 last:border-r-0 ${filterFeatured === opt.value ? "bg-[#0F172A] text-white" : "bg-white text-muted-foreground hover:bg-muted/60"}`}>{opt.label}</button>
                        ))}
                      </div>
                      {filterBrand !== "all" && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary text-xs px-2.5 py-1 font-medium">{filterBrand}<button onClick={() => setFilterBrand("all")}><X className="h-3 w-3" /></button></span>}
                      {filterCategory !== "all" && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary text-xs px-2.5 py-1 font-medium">{filterCategory}<button onClick={() => setFilterCategory("all")}><X className="h-3 w-3" /></button></span>}
                      {filterStock !== "all" && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary text-xs px-2.5 py-1 font-medium">{filterStock === "in-stock" ? "Com estoque" : filterStock === "low-stock" ? "Estoque baixo" : "Sem estoque"}<button onClick={() => setFilterStock("all")}><X className="h-3 w-3" /></button></span>}
                    </div>
                  </div>
                </div>
              )}

              {!showProductForm && (
                filteredProducts.length === 0 ? (
                  <div className="rounded-xl border border-border/60 bg-white py-16 text-center shadow-sm">
                    <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3"><Package className="h-6 w-6 text-muted-foreground/40" /></div>
                    {products.length === 0 ? (<><h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum produto cadastrado</h3><p className="text-sm text-muted-foreground">Clique em &ldquo;Novo Produto&rdquo; para começar</p></>) : (<><h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum produto encontrado</h3><p className="text-sm text-muted-foreground mb-3">Nenhum produto corresponde aos filtros.</p><button type="button" onClick={clearFilters} className="text-sm font-semibold text-primary hover:underline underline-offset-4">Limpar filtros</button></>)}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredProducts.map((product) => {
                      const totalStock = product.variations.reduce((s, v) => s + v.stock, 0)
                      return (
                        <div key={product.id} className="flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md transition-shadow">
                          {product.images[0] ? <div className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 bg-muted"><img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" /></div> : <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center shrink-0"><ImageIcon className="h-5 w-5 text-muted-foreground/40" /></div>}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-sm text-[#0F172A] truncate">{product.name}</h4>
                              {product.featured && <span className="text-[10px] font-bold uppercase bg-[#22D3EE]/10 text-[#22D3EE] px-1.5 py-0.5 rounded border border-[#22D3EE]/20">Destaque</span>}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground/70">{product.brand}</span><span>·</span><span>{product.category}</span><span>·</span>
                              <span className="font-semibold text-[#0F172A]">{formatPrice(product.price)}</span><span>·</span>
                              <span className={totalStock === 0 ? "text-destructive font-medium" : ""}>{totalStock} em estoque</span><span>·</span>
                              <span>{product.variations.length} variação{product.variations.length !== 1 ? "ões" : ""}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button variant="ghost" size="icon" onClick={() => loadProductForEdit(product)} className="h-8 w-8 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(product.id)} className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              )}
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                CATÁLOGOS TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="catalogs">
              <div className="mb-6"><h2 className="text-xl font-bold text-[#0F172A]">Gerenciar Catálogos</h2><p className="text-sm text-muted-foreground">Adicione e gerencie os catálogos das marcas</p></div>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="pb-3 pt-5 px-5">
                    <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                      {editingCatalog ? <><Pencil className="h-4 w-4" />Editar Catálogo</> : <><Upload className="h-4 w-4" />Adicionar Novo Catálogo</>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <form onSubmit={handleAddCatalog} className="space-y-4">
                      <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Marca <span className="text-destructive">*</span></Label><Select value={selectedBrand} onValueChange={setSelectedBrand}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione a marca" /></SelectTrigger><SelectContent>{CATALOG_MARKETING_BRANDS.map((brand) => <SelectItem key={brand} value={brand}>{brand}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Título <span className="text-destructive">*</span></Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Coleção Verão 2025" className="h-9" /></div>
                      <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Descrição</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição (opcional)" rows={2} className="resize-none" /></div>
                      <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Nome do Arquivo <span className="text-destructive">*</span></Label><Input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="Ex: catalogo-verao-2025.pdf" className="h-9" /></div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          Arquivo PDF {!editingCatalog && <span className="text-destructive">*</span>}
                          {editingCatalog && <span className="text-muted-foreground font-normal normal-case tracking-normal">(deixe em branco para manter o atual)</span>}
                        </Label>
                        <label className={`flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl cursor-pointer transition-all ${isUploadingCatalog ? "opacity-50 cursor-not-allowed border-border" : "border-border hover:border-primary/50 hover:bg-primary/5"}`}>
                          <div className="flex flex-col items-center gap-1 text-muted-foreground"><FileText className="h-5 w-5" /><span className="text-xs font-medium">{fileUrl ? "PDF enviado ✓" : "Clique para selecionar o PDF"}</span>{fileUrl && <span className="text-[10px] text-green-600 font-semibold">Upload concluído</span>}</div>
                          <input type="file" accept="application/pdf" onChange={handleCatalogFileChange} disabled={isUploadingCatalog} className="hidden" />
                        </label>
                        {isUploadingCatalog && <p className="text-xs text-primary animate-pulse">Enviando PDF...</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1 bg-[#0F172A] hover:bg-[#1E293B] text-white">
                          {editingCatalog ? <><Pencil className="mr-2 h-4 w-4" />Salvar Alterações</> : <><Upload className="mr-2 h-4 w-4" />Adicionar Catálogo</>}
                        </Button>
                        {editingCatalog && (
                          <Button type="button" variant="outline" onClick={resetCatalogForm} className="shrink-0">Cancelar</Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="pb-3 pt-5 px-5"><CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2"><FileText className="h-4 w-4" />Catálogos ({catalogs.length})</CardTitle></CardHeader>
                  <CardContent className="px-5 pb-5">
                    {catalogsByBrand.map(({ brand, items }) => (
                      <div key={brand} className="mb-5 last:mb-0">
                        <div className="flex items-center gap-2 mb-2"><span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{brand}</span><span className="text-[10px] bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">{items.length}</span></div>
                        {items.length === 0 ? <p className="text-xs text-muted-foreground/50 italic pl-1">Nenhum catálogo</p> : (
                          <div className="space-y-1.5">
                            {items.map((catalog) => (
                              <div key={catalog.id} className="flex items-center justify-between gap-2 p-3 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted/60 transition-colors">
                                <div className="flex-1 min-w-0"><p className="font-medium text-sm text-[#0F172A] truncate">{catalog.title}</p><p className="text-xs text-muted-foreground truncate">{catalog.fileName}</p></div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <Button variant="ghost" size="icon" className="h-7 w-7" asChild><a href={catalog.fileUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3.5 w-3.5" /></a></Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => loadCatalogForEdit(catalog)}><Pencil className="h-3.5 w-3.5" /></Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteCatalog(catalog.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    {catalogs.length === 0 && <div className="text-center py-8 text-muted-foreground"><FileText className="h-8 w-8 mx-auto mb-2 opacity-30" /><p className="text-sm">Nenhum catálogo adicionado ainda</p></div>}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                MARKETING TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="marketing">
              <div className="mb-6"><h2 className="text-xl font-bold text-[#0F172A]">Material de Marketing</h2><p className="text-sm text-muted-foreground">Envie um arquivo ou cole um link de Drive, OneDrive ou Dropbox para os clientes acessarem</p></div>
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Add / Edit form */}
                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="pb-3 pt-5 px-5">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                        {editingMaterial ? <><Pencil className="h-4 w-4" />Editar Material</> : <><Plus className="h-4 w-4" />Adicionar Material</>}
                      </CardTitle>
                      {editingMaterial && <Button variant="outline" size="sm" onClick={resetMaterialForm}>Cancelar</Button>}
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <form onSubmit={handleAddMaterial} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Marca <span className="text-destructive">*</span></Label>
                          <Select value={mBrand} onValueChange={setMBrand}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{CATALOG_MARKETING_BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tipo <span className="text-destructive">*</span></Label>
                          <Select value={mType} onValueChange={(v) => setMType(v as MaterialType)}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{MATERIAL_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Título <span className="text-destructive">*</span></Label>
                        <Input value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="Ex: Lookbook Verão 2025" className="h-9" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Coleção / Temporada</Label>
                        <Input value={mCollection} onChange={(e) => setMCollection(e.target.value)} placeholder="Ex: Verão 2025" className="h-9" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Descrição</Label>
                        <Textarea value={mDescription} onChange={(e) => setMDescription(e.target.value)} placeholder="Descrição do material (opcional)" rows={2} className="resize-none" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Arquivo do Material</Label>
                        <label className={`flex flex-col items-center justify-center w-full h-20 border-2 border-dashed rounded-xl cursor-pointer transition-all ${isUploadingMaterial ? "opacity-50 cursor-not-allowed border-border" : "border-border hover:border-primary/50 hover:bg-primary/5"}`}>
                          <div className="flex flex-col items-center gap-1 text-muted-foreground">
                            <Upload className="h-4 w-4" />
                            <span className="text-xs font-medium">
                              {isUploadingMaterial ? "Enviando..." : mLink ? "Arquivo enviado ✓" : "Clique para enviar um arquivo"}
                            </span>
                          </div>
                          <input type="file" onChange={handleMaterialFileChange} disabled={isUploadingMaterial} className="hidden" />
                        </label>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Link do Material <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                          <Input value={mLink} onChange={(e) => setMLink(e.target.value)} placeholder="https://drive.google.com/..." className="h-9 pl-9" />
                        </div>
                        <p className="text-xs text-muted-foreground/60">Preenchido automaticamente ao enviar um arquivo, ou cole um link de Drive, OneDrive, Dropbox etc.</p>
                      </div>
                      <Button type="submit" className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white">
                        {editingMaterial ? <><Pencil className="mr-2 h-4 w-4" />Salvar Alterações</> : <><Plus className="mr-2 h-4 w-4" />Adicionar Material</>}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {/* Materials list */}
                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="pb-3 pt-5 px-5"><CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2"><Megaphone className="h-4 w-4" />Materiais ({materials.length})</CardTitle></CardHeader>
                  <CardContent className="px-5 pb-5">
                    {materialsByBrand.map(({ brand, items }) => (
                      <div key={brand} className="mb-5 last:mb-0">
                        <div className="flex items-center gap-2 mb-2"><span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{brand}</span><span className="text-[10px] bg-muted text-muted-foreground rounded-full px-1.5 py-0.5">{items.length}</span></div>
                        {items.length === 0 ? <p className="text-xs text-muted-foreground/50 italic pl-1">Nenhum material</p> : (
                          <div className="space-y-1.5">
                            {items.map((material) => {
                              const cfg = MATERIAL_TYPE_CONFIG[material.type] ?? MATERIAL_TYPE_CONFIG["Outros"]
                              const Icon = cfg.icon
                              return (
                                <div key={material.id} className="flex items-center justify-between gap-2 p-3 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted/60 transition-colors">
                                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                    <span className={`inline-flex items-center justify-center h-7 w-7 rounded-md shrink-0 ${cfg.bg}`}><Icon className={`h-3.5 w-3.5 ${cfg.color}`} /></span>
                                    <div className="min-w-0">
                                      <p className="font-medium text-sm text-[#0F172A] truncate">{material.title}</p>
                                      <p className="text-xs text-muted-foreground">{material.type}{material.collection && ` · ${material.collection}`}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild><a href={material.link} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3.5 w-3.5" /></a></Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-muted" onClick={() => loadMaterialForEdit(material)}><Pencil className="h-3.5 w-3.5" /></Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteMaterial(material.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                    {materials.length === 0 && <div className="text-center py-8 text-muted-foreground"><Megaphone className="h-8 w-8 mx-auto mb-2 opacity-30" /><p className="text-sm">Nenhum material adicionado ainda</p></div>}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                LEADS TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="leads">
              <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Leads</h2>
                  <p className="text-sm text-muted-foreground">Envios do formulário de contato e de "seja revendedor" do site</p>
                </div>
                <Select value={leadTypeFilter} onValueChange={(v) => setLeadTypeFilter(v as typeof leadTypeFilter)}>
                  <SelectTrigger className="h-9 w-44 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os tipos</SelectItem>
                    <SelectItem value="contato">Contato</SelectItem>
                    <SelectItem value="revendedor">Revendedor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Card className="border-border/60 shadow-sm">
                <CardHeader className="pb-3 pt-5 px-5">
                  <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                    <Inbox className="h-4 w-4" />Leads ({filteredLeads.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5 space-y-3">
                  {filteredLeads.map((lead) => (
                    <div key={lead.id} className="p-4 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted/60 transition-colors">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                            lead.type === "revendedor" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                          }`}>
                            {lead.type === "revendedor" ? "Revendedor" : "Contato"}
                          </span>
                          <h3 className="font-semibold text-sm text-[#0F172A] mt-1.5">{lead.name}</h3>
                          <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                            {new Date(lead.createdAt).toLocaleString("pt-BR")}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Select value={lead.status} onValueChange={(v) => handleLeadStatusChange(lead.id, v as LeadStatus)}>
                            <SelectTrigger className="h-8 text-xs w-36"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {(Object.keys(LEAD_STATUS_LABEL) as LeadStatus[]).map((s) => (
                                <SelectItem key={s} value={s}>{LEAD_STATUS_LABEL[s]}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteLead(lead.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="text-xs text-muted-foreground mt-3 space-y-1">
                        {lead.email && <p><span className="font-medium text-foreground/70">Email:</span> {lead.email}</p>}
                        {lead.phone && <p><span className="font-medium text-foreground/70">Telefone:</span> {lead.phone}</p>}
                        {lead.message && <p><span className="font-medium text-foreground/70">Mensagem:</span> {lead.message}</p>}
                        {lead.type === "revendedor" && (
                          <>
                            {!!lead.data.contactName && <p><span className="font-medium text-foreground/70">Nome do responsável:</span> {String(lead.data.contactName)}</p>}
                            {!!lead.data.cnpj && <p><span className="font-medium text-foreground/70">CNPJ:</span> {String(lead.data.cnpj)}</p>}
                            {!!lead.data.city && <p><span className="font-medium text-foreground/70">Cidade:</span> {String(lead.data.city)}</p>}
                            {!!lead.data.currentBrands && <p><span className="font-medium text-foreground/70">Marcas atuais:</span> {String(lead.data.currentBrands)}</p>}
                            {!!lead.data.instagram && <p><span className="font-medium text-foreground/70">Instagram:</span> {String(lead.data.instagram)}</p>}
                            {Array.isArray(lead.data.interestedBrands) && lead.data.interestedBrands.length > 0 && (
                              <p><span className="font-medium text-foreground/70">Marcas de interesse:</span> {(lead.data.interestedBrands as string[]).join(", ")}</p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                  {filteredLeads.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Inbox className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Nenhum lead recebido ainda</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                CLIENTES TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="clientes">
              {/* Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Total de clientes", value: clients.length, icon: Users,      color: "text-blue-600",  bg: "bg-blue-50" },
                  { label: "Clientes ativos",   value: activeClients,  icon: UserCheck,  color: "text-green-600", bg: "bg-green-50" },
                  { label: "Inativos",          value: inactiveClients,icon: UserX,      color: "text-red-500",   bg: "bg-red-50" },
                  { label: "Logins este mês",   value: loginsThisMonth,icon: TrendingUp, color: "text-violet-600",bg: "bg-violet-50" },
                ].map(({ label, value, icon: Icon, color, bg }) => (
                  <div key={label} className="rounded-xl border border-border/60 bg-white p-4 shadow-sm flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}><Icon className={`h-5 w-5 ${color}`} /></div>
                    <div><p className="text-2xl font-black text-[#0F172A]">{value}</p><p className="text-xs text-muted-foreground leading-tight mt-0.5">{label}</p></div>
                  </div>
                ))}
              </div>

              {/* Client form */}
              {showClientForm && (
                <Card className="mb-8 border-border/60 shadow-sm">
                  <CardHeader className="pb-2 pt-5 px-5">
                    <div className="flex items-center justify-between">
                      <div><CardTitle className="text-sm font-semibold text-[#0F172A]">{editingClient ? "Editar cliente" : "Novo cliente"}</CardTitle><CardDescription className="text-xs mt-0.5">O cliente fará login com o CNPJ cadastrado.</CardDescription></div>
                      <Button variant="outline" size="sm" onClick={resetClientForm}>Cancelar</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    <form onSubmit={handleSaveClient} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Razão Social <span className="text-destructive">*</span></Label>
                          <Input value={cCompanyName} onChange={(e) => setCCompanyName(e.target.value)} placeholder="Nome da empresa" className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Nome Fantasia</Label>
                          <Input value={cTradeName} onChange={(e) => setCTradeName(e.target.value)} placeholder="Nome comercial (opcional)" className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">CNPJ <span className="text-destructive">*</span></Label>
                          <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                            <Input value={cCnpj} onChange={(e) => setCCnpj(maskCnpj(e.target.value))} placeholder="00.000.000/0000-00" inputMode="numeric" className="h-9 pl-9 font-mono" />
                          </div>
                          <p className="text-[10px] text-muted-foreground/60">O cliente pode usar os primeiros 8 dígitos para entrar.</p>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contato</Label>
                          <Input value={cContactName} onChange={(e) => setCContactName(e.target.value)} placeholder="Nome do responsável" className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">E-mail</Label>
                          <Input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="email@empresa.com.br" className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Telefone / WhatsApp</Label>
                          <Input value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="(00) 00000-0000" className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Cidade</Label>
                          <Input value={cCity} onChange={(e) => setCCity(e.target.value)} placeholder="Ex: Campinas" className="h-9" />
                          <p className="text-[10px] text-muted-foreground/60">Usado no planejador de rotas para sugerir visitas.</p>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">UF</Label>
                          <Input value={cState} onChange={(e) => setCState(e.target.value.slice(0, 2).toUpperCase())} placeholder="SP" maxLength={2} className="h-9 uppercase" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</Label>
                          <div className="flex items-center gap-3 h-9">
                            <Switch checked={cActive} onCheckedChange={setCActive} />
                            <span className="text-sm text-muted-foreground">{cActive ? "Cliente ativo" : "Cliente inativo"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3 pt-2">
                        <Button type="submit" className="bg-[#0F172A] hover:bg-[#1E293B] text-white">{editingClient ? "Salvar alterações" : "Cadastrar cliente"}</Button>
                        <Button type="button" variant="outline" onClick={resetClientForm}>Cancelar</Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}

              {/* List header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Clientes Cadastrados</h2>
                  <p className="text-sm text-muted-foreground">{filteredClients.length === clients.length ? `${clients.length} cliente${clients.length !== 1 ? "s" : ""}` : `${filteredClients.length} de ${clients.length}`}</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar por nome ou CNPJ..." value={clientSearch} onChange={(e) => setClientSearch(e.target.value)} className="pl-9" />
                  </div>
                  {!showClientForm && (
                    <div className="flex items-center gap-2 shrink-0">
                      <label className="cursor-pointer">
                        <div className="inline-flex items-center gap-2 h-9 px-3 rounded-md border border-border/60 bg-white text-sm font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors">
                          <Upload className="h-4 w-4" />
                          <span className="hidden sm:inline">Importar Excel</span>
                        </div>
                        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportFile} className="hidden" />
                      </label>
                      <Button onClick={() => { resetClientForm(); setShowClientForm(true) }} className="bg-[#0F172A] hover:bg-[#1E293B] text-white">
                        <Plus className="h-4 w-4 mr-2" />Novo Cliente
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Import result banner */}
              {importResult && (
                <div className={`mb-4 rounded-xl border px-4 py-3 text-sm flex items-start justify-between gap-3 ${importResult.errors.length === 0 ? "bg-green-50 border-green-200 text-green-800" : "bg-amber-50 border-amber-200 text-amber-800"}`}>
                  <div>
                    <p className="font-semibold">{importResult.added} cliente{importResult.added !== 1 ? "s" : ""} importado{importResult.added !== 1 ? "s" : ""} com sucesso.</p>
                    {importResult.errors.length > 0 && (
                      <ul className="mt-1 list-disc list-inside text-xs space-y-0.5">
                        {importResult.errors.map((e, i) => <li key={i}>{e}</li>)}
                      </ul>
                    )}
                  </div>
                  <button onClick={() => setImportResult(null)} className="shrink-0 text-current opacity-60 hover:opacity-100"><X className="h-4 w-4" /></button>
                </div>
              )}

              {/* Import preview */}
              {showImportPreview && importRows.length > 0 && (
                <Card className="mb-6 border-border/60 shadow-sm">
                  <CardHeader className="pb-2 pt-5 px-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Pré-visualização · {importFileName}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {importRows.length} linha{importRows.length !== 1 ? "s" : ""} detectada{importRows.length !== 1 ? "s" : ""}. Revise antes de confirmar.
                        </CardDescription>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => { setShowImportPreview(false); setImportRows([]) }}>Cancelar</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="px-5 pb-5 space-y-4">
                    <div className="rounded-lg border border-border/60 overflow-auto max-h-72">
                      <table className="w-full text-xs">
                        <thead className="bg-muted/60 sticky top-0">
                          <tr>
                            {["CNPJ", "Razão Social", "Nome Fantasia", "Contato", "E-mail", "Telefone"].map((h) => (
                              <th key={h} className="px-3 py-2 text-left font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {importRows.slice(0, 50).map((row, i) => (
                            <tr key={i} className="border-t border-border/40 hover:bg-muted/20">
                              <td className="px-3 py-1.5 font-mono whitespace-nowrap">{formatCnpj(row.cnpj)}</td>
                              <td className="px-3 py-1.5 max-w-48 truncate">{row.companyName}</td>
                              <td className="px-3 py-1.5 max-w-36 truncate text-muted-foreground">{row.tradeName || "—"}</td>
                              <td className="px-3 py-1.5 whitespace-nowrap">{row.contactName || "—"}</td>
                              <td className="px-3 py-1.5 whitespace-nowrap">{row.email || "—"}</td>
                              <td className="px-3 py-1.5 whitespace-nowrap">{row.phone || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {importRows.length > 50 && (
                        <p className="text-xs text-muted-foreground text-center py-2 border-t border-border/40">
                          + {importRows.length - 50} linhas não exibidas
                        </p>
                      )}
                    </div>
                    <div className="flex gap-3">
                      <Button onClick={handleConfirmImport} disabled={importLoading} className="bg-[#0F172A] hover:bg-[#1E293B] text-white">
                        {importLoading ? "Importando..." : `Confirmar importação (${importRows.length})`}
                      </Button>
                      <Button variant="outline" onClick={() => { setShowImportPreview(false); setImportRows([]) }}>Cancelar</Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Client list */}
              {filteredClients.length === 0 ? (
                <div className="rounded-xl border border-border/60 bg-white py-16 text-center shadow-sm">
                  <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3"><Users className="h-6 w-6 text-muted-foreground/40" /></div>
                  {clients.length === 0 ? (<><h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum cliente cadastrado</h3><p className="text-sm text-muted-foreground">Clique em &ldquo;Novo Cliente&rdquo; para começar</p></>) : (<><h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum cliente encontrado</h3><p className="text-sm text-muted-foreground">Nenhum cliente corresponde à busca.</p></>)}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredClients.map((client) => (
                    <div key={client.id} className="flex items-center gap-4 p-4 rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md transition-shadow">
                      {/* Avatar */}
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <span className="text-sm font-bold text-muted-foreground">{client.companyName.charAt(0).toUpperCase()}</span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-semibold text-sm text-[#0F172A] truncate">{client.tradeName || client.companyName}</h4>
                          {client.tradeName && <span className="text-[10px] text-muted-foreground truncate hidden md:inline">{client.companyName}</span>}
                          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${client.active ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                            {client.active ? "Ativo" : "Inativo"}
                          </span>
                          {!client.passwordSet && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border bg-amber-50 text-amber-700 border-amber-200">
                              Senha padrão
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                          <span className="font-mono">{formatCnpj(client.cnpj)}</span>
                          {client.contactName && <><span>·</span><span>{client.contactName}</span></>}
                          {client.email && <><span>·</span><span>{client.email}</span></>}
                          {client.city && <><span>·</span><span>{client.city}{client.state && `/${client.state}`}</span></>}
                          <span>·</span>
                          <span>{client.loginCount} acesso{client.loginCount !== 1 ? "s" : ""}</span>
                          {client.lastLoginAt && <><span>·</span><span>Último: {new Date(client.lastLoginAt).toLocaleDateString("pt-BR")}</span></>}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost" size="sm"
                          onClick={() => handleToggleClientStatus(client.id, !client.active)}
                          className={`h-8 text-xs ${client.active ? "text-red-500 hover:text-red-600 hover:bg-red-50" : "text-green-600 hover:text-green-700 hover:bg-green-50"}`}
                        >
                          {client.active ? "Desativar" : "Ativar"}
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleResetClientPassword(client.id)} title="Resetar senha" className="h-8 w-8 hover:bg-muted"><KeyRound className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => loadClientForEdit(client)} className="h-8 w-8 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClient(client.id)} className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                ROTAS TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="rotas">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#0F172A]">Planejador de Rotas</h2>
                <p className="text-sm text-muted-foreground">
                  Informe a origem e as cidades que precisa visitar — calculamos a melhor ordem pelo Google Maps
                  e sugerimos clientes próximos da rota.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Planner form + result */}
                <div className="space-y-6">
                  <Card className="border-border/60 shadow-sm">
                    <CardHeader className="pb-3 pt-5 px-5">
                      <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                        <Route className="h-4 w-4" />Nova Viagem
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-5 pb-5 space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Origem <span className="text-destructive">*</span></Label>
                          <Input value={tOriginCity} onChange={(e) => setTOriginCity(e.target.value)} placeholder="Ex: Indaiatuba" className="h-9" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">UF</Label>
                          <Input value={tOriginState} onChange={(e) => setTOriginState(e.target.value.slice(0, 2).toUpperCase())} placeholder="SP" maxLength={2} className="h-9 uppercase" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Destinos <span className="text-destructive">*</span></Label>
                        {tDestinations.map((dest, i) => (
                          <div key={i} className="grid grid-cols-3 gap-3">
                            <Input
                              value={dest.city}
                              onChange={(e) => handleDestinationChange(i, "city", e.target.value)}
                              placeholder={`Ex: Campinas`}
                              className="h-9 col-span-2"
                            />
                            <div className="flex gap-2">
                              <Input
                                value={dest.state}
                                onChange={(e) => handleDestinationChange(i, "state", e.target.value)}
                                placeholder="SP"
                                maxLength={2}
                                className="h-9 uppercase"
                              />
                              {tDestinations.length > 1 && (
                                <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveDestinationRow(i)} className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive">
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={handleAddDestinationRow} className="mt-1">
                          <Plus className="mr-1.5 h-3.5 w-3.5" />Adicionar cidade
                        </Button>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2.5">
                          <Switch checked={tRoundTrip} onCheckedChange={setTRoundTrip} />
                          <span className="text-sm text-muted-foreground">Retornar para a origem</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Label className="text-xs text-muted-foreground whitespace-nowrap">Raio de busca</Label>
                          <Input
                            type="number"
                            min={5}
                            max={200}
                            value={tRadiusKm}
                            onChange={(e) => setTRadiusKm(Number(e.target.value) || 40)}
                            className="h-8 w-16 text-xs"
                          />
                          <span className="text-xs text-muted-foreground">km</span>
                        </div>
                      </div>

                      {tPlanError && (
                        <p className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">{tPlanError}</p>
                      )}

                      <Button onClick={handlePlanTrip} disabled={tPlanning} className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white">
                        {tPlanning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Calculando rota...</> : <><Route className="mr-2 h-4 w-4" />Calcular melhor rota</>}
                      </Button>
                    </CardContent>
                  </Card>

                  {tPlan && (
                    <Card className="border-border/60 shadow-sm">
                      <CardHeader className="pb-3 pt-5 px-5">
                        <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                          <MapPin className="h-4 w-4" />Roteiro Calculado
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {tPlan.totalDistanceKm} km · aprox. {formatDuration(tPlan.totalDurationMin)} de estrada
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="px-5 pb-5 space-y-5">
                        <TripRouteMap stops={tPlan.stops} polyline={tPlan.polyline} />
                        <ol className="space-y-2">
                          {tPlan.stops.map((stop, i) => (
                            <li key={i} className="flex items-start gap-3">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-white text-[11px] font-bold">{i + 1}</span>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-[#0F172A]">{stop.city}{stop.state && `/${stop.state}`}</p>
                                {stop.legDistanceKm != null && (
                                  <p className="text-[11px] text-muted-foreground">+{stop.legDistanceKm} km · {formatDuration(stop.legDurationMin ?? 0)}</p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ol>

                        {tPlan.nearbyClients.length > 0 ? (
                          <div className="space-y-2 pt-2 border-t border-border/60">
                            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                              Clientes na rota ({tPlan.nearbyClients.length})
                            </Label>
                            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                              {tPlan.nearbyClients.map((nc) => (
                                <label key={nc.id} className="flex items-center gap-2.5 p-2 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted/60 cursor-pointer transition-colors">
                                  <input
                                    type="checkbox"
                                    checked={tSelectedClientIds.has(nc.id)}
                                    onChange={() => toggleSelectedClient(nc.id)}
                                    className="h-4 w-4 rounded border-border"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-[#0F172A] truncate">{nc.tradeName || nc.companyName}</p>
                                    <p className="text-[11px] text-muted-foreground">{nc.city}{nc.state && `/${nc.state}`}</p>
                                  </div>
                                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${nc.matchType === "exact" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                                    {nc.matchType === "exact" ? "na cidade" : `${nc.distanceKm} km`}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground/60 italic pt-2 border-t border-border/60">
                            Nenhum cliente com cidade cadastrada perto dessa rota ainda.
                          </p>
                        )}

                        <div className="flex gap-2 pt-2 border-t border-border/60">
                          <Input value={tTripName} onChange={(e) => setTTripName(e.target.value)} placeholder="Nome da viagem" className="h-9" />
                          <Button onClick={handleSaveTrip} disabled={tSavingName} className="shrink-0 bg-[#0F172A] hover:bg-[#1E293B] text-white">
                            {tSavingName ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar viagem"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Trip history */}
                <Card className="border-border/60 shadow-sm">
                  <CardHeader className="pb-3 pt-5 px-5">
                    <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                      <ClipboardList className="h-4 w-4" />Histórico de Viagens ({trips.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    {trips.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Route className="h-8 w-8 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">Nenhuma viagem salva ainda</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {trips.map((trip) => {
                          const expanded = expandedTripId === trip.id
                          return (
                            <div key={trip.id} className="rounded-lg border border-border/60 bg-muted/30 overflow-hidden">
                              <div className="w-full flex items-center gap-2 p-3">
                                <button
                                  type="button"
                                  onClick={() => setExpandedTripId(expanded ? null : trip.id)}
                                  className="flex-1 min-w-0 flex items-center justify-between gap-3 text-left hover:opacity-70 transition-opacity"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#0F172A] truncate">{trip.name}</p>
                                    <p className="text-[11px] text-muted-foreground">
                                      {new Date(trip.createdAt).toLocaleDateString("pt-BR")} · {trip.stops.length} cidades · {trip.totalDistanceKm} km
                                    </p>
                                  </div>
                                  <span className={`shrink-0 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${trip.status === "completed" ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                                    {trip.status === "completed" ? "Concluída" : "Planejada"}
                                  </span>
                                </button>
                                <Button
                                  variant="ghost" size="icon"
                                  onClick={() => handleDeleteTrip(trip.id)}
                                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                              {expanded && (
                                <div className="px-3 pb-3 space-y-3 border-t border-border/60 pt-3">
                                  {trip.polyline.length > 0 && (
                                    <TripRouteMap stops={trip.stops} polyline={trip.polyline} className="h-56" />
                                  )}
                                  <ol className="space-y-1.5">
                                    {trip.stops.map((stop, i) => (
                                      <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-white text-[10px] font-bold">{i + 1}</span>
                                        <span className="text-[#0F172A] font-medium">{stop.city}{stop.state && `/${stop.state}`}</span>
                                        {stop.legDistanceKm != null && <span>· +{stop.legDistanceKm} km</span>}
                                      </li>
                                    ))}
                                  </ol>
                                  {trip.visitedClientIds.length > 0 && (
                                    <p className="text-[11px] text-muted-foreground">
                                      {trip.visitedClientIds.length} cliente(s) marcado(s) para visita nessa viagem.
                                    </p>
                                  )}
                                  <Button
                                    variant="outline" size="sm"
                                    onClick={() => handleMarkTripStatus(trip.id, trip.status === "completed" ? "planned" : "completed")}
                                    className="h-8 text-xs"
                                  >
                                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                                    {trip.status === "completed" ? "Marcar como planejada" : "Marcar como concluída"}
                                  </Button>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                PEDIDOS TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="pedidos">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#0F172A]">Pedidos por Cliente</h2>
                <p className="text-sm text-muted-foreground">Selecione um cliente para enviar ou gerenciar cópias de pedidos.</p>
              </div>

              {!selectedOrderClient ? (
                /* ── Client list ── */
                <div className="space-y-4">
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <input
                      type="text"
                      placeholder="Buscar cliente..."
                      value={orderClientSearch}
                      onChange={(e) => setOrderClientSearch(e.target.value)}
                      className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-border/60 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  {filteredOrderClients.length === 0 ? (
                    <div className="rounded-xl border border-border/60 bg-white py-16 text-center shadow-sm">
                      <Users className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">Nenhum cliente encontrado</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredOrderClients.map((client) => (
                        <button
                          key={client.id}
                          type="button"
                          onClick={() => selectOrderClient(client)}
                          className="w-full flex items-center justify-between gap-4 p-4 rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md hover:border-primary/30 transition-all text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                              <Building2 className="h-4 w-4 text-muted-foreground/60" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-[#0F172A]">{client.companyName}</p>
                              <p className="text-xs text-muted-foreground">{formatCnpj(client.cnpj)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${client.active ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                              {client.active ? "Ativo" : "Inativo"}
                            </span>
                            <ClipboardList className="h-4 w-4 text-muted-foreground/40" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* ── Orders for selected client ── */
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" onClick={() => { setSelectedOrderClient(null); setClientOrders([]) }} className="gap-1.5">
                      <ChevronLeft className="h-4 w-4" />
                      Voltar
                    </Button>
                    <div className="h-4 w-px bg-border" />
                    <div>
                      <p className="font-semibold text-sm text-[#0F172A]">{selectedOrderClient.companyName}</p>
                      <p className="text-xs text-muted-foreground">{formatCnpj(selectedOrderClient.cnpj)}</p>
                    </div>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Upload form */}
                    <Card className="border-border/60 shadow-sm">
                      <CardHeader className="pb-3 pt-5 px-5">
                        <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                          <Upload className="h-4 w-4" />Enviar Cópia de Pedido
                        </CardTitle>
                        <CardDescription className="text-xs">PDF ou Excel (xlsx, xls, csv)</CardDescription>
                      </CardHeader>
                      <CardContent className="px-5 pb-5 space-y-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Descrição (opcional)</Label>
                          <input
                            type="text"
                            value={orderDescription}
                            onChange={(e) => setOrderDescription(e.target.value)}
                            placeholder="Ex: Pedido #1042 – Coleção Verão 26"
                            className="w-full h-9 px-3 text-sm rounded-lg border border-border/60 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </div>
                        <label className={`flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-xl cursor-pointer transition-all ${isUploadingOrder ? "opacity-50 cursor-not-allowed border-border" : "border-border hover:border-primary/50 hover:bg-primary/5"}`}>
                          <div className="flex flex-col items-center gap-1 text-muted-foreground">
                            <FileText className="h-5 w-5" />
                            <span className="text-xs font-medium">Clique para selecionar o arquivo</span>
                            <span className="text-[10px] opacity-60">PDF, Excel ou CSV</span>
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.xlsx,.xls,.csv"
                            onChange={handleOrderFileChange}
                            disabled={isUploadingOrder}
                            className="hidden"
                          />
                        </label>
                        {isUploadingOrder && <p className="text-xs text-primary animate-pulse">Enviando arquivo...</p>}
                      </CardContent>
                    </Card>

                    {/* Orders list */}
                    <Card className="border-border/60 shadow-sm">
                      <CardHeader className="pb-3 pt-5 px-5">
                        <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                          <ClipboardList className="h-4 w-4" />Pedidos Enviados ({clientOrders.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-5 pb-5">
                        {clientOrders.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            <ClipboardList className="h-8 w-8 mx-auto mb-2 opacity-30" />
                            <p className="text-sm">Nenhum pedido enviado ainda</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {clientOrders.map((order) => (
                              <div key={order.id} className="flex items-center gap-3 p-3 rounded-lg border border-border/60 bg-muted/30">
                                <FileText className="h-4 w-4 text-amber-500 shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-[#0F172A] truncate">{order.fileName || order.originalName}</p>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <Calendar className="h-3 w-3 text-muted-foreground/50" />
                                    <span className="text-[10px] text-muted-foreground/70">
                                      {new Date(order.uploadedAt).toLocaleDateString("pt-BR")}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                                    <a href={order.fileUrl} target="_blank" rel="noopener noreferrer"><Download className="h-3.5 w-3.5" /></a>
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteOrder(order.id)}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                FATURAMENTO TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="faturamento">
              <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Faturamento por Loja</h2>
                  <p className="text-sm text-muted-foreground">
                    Faça upload do Excel mensal para visualizar o resumo de compras por loja e marca.
                  </p>
                </div>
                <label className="cursor-pointer shrink-0">
                  <div className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg border text-sm font-medium transition-colors ${fatLoading ? "opacity-50 cursor-not-allowed border-border bg-muted text-muted-foreground" : "border-[#0F172A] bg-[#0F172A] text-white hover:bg-[#1E293B]"}`}>
                    <Upload className="h-4 w-4" />
                    {fatLoading ? "Processando..." : fatFileName ? "Trocar arquivo" : "Carregar Excel"}
                  </div>
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFaturamentoFile} disabled={fatLoading} className="hidden" />
                </label>
              </div>

              {/* Status / error message */}
              {fatStatus && (
                <div className={`mb-4 rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${fatStatus.startsWith("Erro") || fatStatus.startsWith("Nenhum") ? "bg-red-50 border-red-200 text-red-700" : "bg-blue-50 border-blue-200 text-blue-700"}`}>
                  <span>{fatStatus}</span>
                  <button onClick={() => setFatStatus("")} className="shrink-0 opacity-60 hover:opacity-100"><X className="h-4 w-4" /></button>
                </div>
              )}

              {!fatRows.length ? (
                <div className="rounded-xl border-2 border-dashed border-border/60 bg-white py-20 text-center">
                  <BarChart2 className="h-12 w-12 mx-auto mb-3 text-muted-foreground/20" />
                  <h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum arquivo carregado</h3>
                  <p className="text-sm text-muted-foreground/70">Carregue o Excel de faturamento para ver o resumo</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary cards */}
                  <div className={`grid gap-4 ${fatBrands.length <= 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"}`}>
                    <div className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Total Geral</p>
                      <p className="text-xl font-black text-[#0F172A]">{brl(fatGrandTotal)}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{fatRows.length} lojas · {fatFileName}</p>
                    </div>
                    {fatBrands.map((brand) => (
                      <div key={brand} className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                        <p className="text-xs text-muted-foreground mb-1 truncate">{brand}</p>
                        <p className="text-lg font-black text-[#0F172A]">{brl(fatTotals[brand] ?? 0)}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {fatRows.filter((r) => (r.brands[brand] ?? 0) > 0).length} lojas
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Search + sort */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1 max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                      <input
                        type="text"
                        placeholder="Buscar loja..."
                        value={fatSearch}
                        onChange={(e) => setFatSearch(e.target.value)}
                        className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-border/60 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <ArrowUpDown className="h-3.5 w-3.5" />
                      <span>Ordenar por:</span>
                      {["total", ...fatBrands].map((b) => (
                        <button
                          key={b}
                          onClick={() => setFatSortBrand(b)}
                          className={`px-2.5 py-1 rounded-md font-medium transition-colors ${fatSortBrand === b ? "bg-[#0F172A] text-white" : "bg-muted/60 text-muted-foreground hover:bg-muted"}`}
                        >
                          {b === "total" ? "Total" : b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pivot table */}
                  <div className="rounded-xl border border-border/60 bg-white shadow-sm overflow-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border/60 bg-muted/40">
                          <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap sticky left-0 bg-muted/40 min-w-48">
                            Loja
                          </th>
                          {fatBrands.map((brand) => (
                            <th key={brand} className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">
                              {brand}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-black text-[#0F172A] whitespace-nowrap border-l border-border/60">
                            TOTAL
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {fatFiltered.map((row, i) => (
                          <tr key={row.store} className={`border-b border-border/40 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-muted/10"} hover:bg-blue-50/50 transition-colors`}>
                            <td className={`px-4 py-2.5 font-medium text-[#0F172A] sticky left-0 ${i % 2 === 0 ? "bg-white" : "bg-muted/10"} hover:bg-blue-50/50`}>
                              {row.store}
                            </td>
                            {fatBrands.map((brand) => (
                              <td key={brand} className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">
                                {(row.brands[brand] ?? 0) > 0 ? brl(row.brands[brand]) : <span className="opacity-30">—</span>}
                              </td>
                            ))}
                            <td className="px-4 py-2.5 text-right font-bold text-[#0F172A] tabular-nums border-l border-border/60">
                              {brl(row.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-border/60 bg-muted/40 font-bold">
                          <td className="px-4 py-3 font-black text-[#0F172A] sticky left-0 bg-muted/40">
                            TOTAL ({fatFiltered.length} lojas)
                          </td>
                          {fatBrands.map((brand) => (
                            <td key={brand} className="px-4 py-3 text-right text-[#0F172A] tabular-nums">
                              {brl(fatFiltered.reduce((s, r) => s + (r.brands[brand] ?? 0), 0))}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-right font-black text-[#0F172A] tabular-nums border-l border-border/60">
                            {brl(fatFiltered.reduce((s, r) => s + r.total, 0))}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ═══════════════════════════════════════════════════════════════
                GIRO TAB
            ═══════════════════════════════════════════════════════════════ */}
            <TabsContent value="giro">
              <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">Balanço Ophicina</h2>
                  <p className="text-sm text-muted-foreground">
                    Faça upload do Excel de giro (aba "geral") para ver o resumo por rede, loja e produto.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {giroRows.length > 0 && (
                    <Button
                      variant="outline"
                      className="h-9 gap-2"
                      onClick={handleExportGiroPdf}
                      disabled={giroExporting}
                    >
                      <Download className="h-4 w-4" />
                      {giroExporting ? "Gerando PDF..." : "Exportar PDF"}
                    </Button>
                  )}
                  <label className="cursor-pointer shrink-0">
                    <div className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg border text-sm font-medium transition-colors ${giroLoading ? "opacity-50 cursor-not-allowed border-border bg-muted text-muted-foreground" : "border-[#0F172A] bg-[#0F172A] text-white hover:bg-[#1E293B]"}`}>
                      <Upload className="h-4 w-4" />
                      {giroLoading ? "Processando..." : giroFileName ? "Trocar arquivo" : "Carregar Excel"}
                    </div>
                    <input type="file" accept=".xlsx,.xls,.csv" onChange={handleGiroFile} disabled={giroLoading} className="hidden" />
                  </label>
                </div>
              </div>

              {giroStatus && (
                <div className={`mb-4 rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3 ${giroStatus.startsWith("Erro") || giroStatus.startsWith("Nenhum") ? "bg-red-50 border-red-200 text-red-700" : "bg-blue-50 border-blue-200 text-blue-700"}`}>
                  <span>{giroStatus}</span>
                  <button onClick={() => setGiroStatus("")} className="shrink-0 opacity-60 hover:opacity-100"><X className="h-4 w-4" /></button>
                </div>
              )}

              {!giroRows.length ? (
                <div className="rounded-xl border-2 border-dashed border-border/60 bg-white py-20 text-center">
                  <Repeat className="h-12 w-12 mx-auto mb-3 text-muted-foreground/20" />
                  <h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum arquivo carregado</h3>
                  <p className="text-sm text-muted-foreground/70">Carregue o Excel de giro para ver o resumo</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Giro Geral</p>
                      <p className="text-xl font-black text-[#0F172A]">{pct(giroGeral)}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{giroFileName}</p>
                    </div>
                    <div className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Total Vendas</p>
                      <p className="text-xl font-black text-[#0F172A]">{giroTotalVendas.toLocaleString("pt-BR")}</p>
                    </div>
                    <div className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Total Entradas</p>
                      <p className="text-xl font-black text-[#0F172A]">{giroTotalEntradas.toLocaleString("pt-BR")}</p>
                    </div>
                    <div className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                      <p className="text-xs text-muted-foreground mb-1">Estoque Atual</p>
                      <p className="text-xl font-black text-[#0F172A]">{giroTotalEstoque.toLocaleString("pt-BR")}</p>
                    </div>
                  </div>

                  {/* Sub-view switcher */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {([
                      { value: "rede", label: "Giro por Rede" },
                      { value: "loja", label: "Giro por Loja" },
                      { value: "produto", label: "Giro por Produto" },
                      { value: "produtoTotal", label: "Performance por Produto (Rede)" },
                      { value: "estoque", label: "Estoque por Produto" },
                      { value: "estoqueTotal", label: "Estoque Agrupado (Rede)" },
                    ] as const).map((v) => (
                      <button
                        key={v.value}
                        onClick={() => setGiroView(v.value)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${giroView === v.value ? "bg-[#0F172A] text-white" : "bg-muted/60 text-muted-foreground hover:bg-muted"}`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>

                  {(giroView === "rede" || giroView === "loja") && (() => {
                    const groupData = giroView === "rede" ? giroPorRede : giroPorLoja
                    return (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-border/60 bg-white p-4 shadow-sm">
                          <h3 className="text-sm font-semibold text-[#0F172A] mb-4">
                            {giroView === "rede" ? "Giro por Rede" : "Giro por Loja"}
                          </h3>
                          <ResponsiveContainer width="100%" height={Math.max(240, groupData.length * 34)}>
                            <BarChart data={groupData} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                              <XAxis type="number" domain={[0, 1]} tickFormatter={(v) => `${Math.round(v * 100)}%`} tick={{ fontSize: 12 }} />
                              <YAxis type="category" dataKey="label" width={200} tick={{ fontSize: 11 }} />
                              <RechartsTooltip formatter={(value: number) => [pct(value), "Giro"]} />
                              <Bar dataKey="giro" fill="#F59E0B" radius={[0, 6, 6, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="rounded-xl border border-border/60 bg-white shadow-sm overflow-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-border/60 bg-muted/40">
                                <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap">
                                  {giroView === "rede" ? "Rede" : "Loja"}
                                </th>
                                <th className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">Vendas</th>
                                <th className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">Entradas</th>
                                <th className="px-4 py-3 text-right font-black text-[#0F172A] whitespace-nowrap border-l border-border/60">Giro</th>
                              </tr>
                            </thead>
                            <tbody>
                              {groupData.map((g, i) => (
                                <tr key={g.label} className={`border-b border-border/40 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-muted/10"}`}>
                                  <td className="px-4 py-2.5 font-medium text-[#0F172A]">{g.label}</td>
                                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">{g.vendas.toLocaleString("pt-BR")}</td>
                                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">{g.entradas.toLocaleString("pt-BR")}</td>
                                  <td className="px-4 py-2.5 text-right font-bold text-[#0F172A] tabular-nums border-l border-border/60">{pct(g.giro)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )
                  })()}

                  {(giroView === "produto" || giroView === "estoque" || giroView === "produtoTotal" || giroView === "estoqueTotal") && (
                    <div className="space-y-4">
                      <div className="relative max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <input
                          type="text"
                          placeholder={giroView === "produtoTotal" || giroView === "estoqueTotal" ? "Buscar referência ou descrição..." : "Buscar referência, descrição ou loja..."}
                          value={giroSearch}
                          onChange={(e) => setGiroSearch(e.target.value)}
                          className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-border/60 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>

                      {(giroView === "produtoTotal" || giroView === "estoqueTotal") ? (
                        <div className="rounded-xl border border-border/60 bg-white shadow-sm overflow-auto max-h-[600px]">
                          <table className="w-full text-sm">
                            <thead className="sticky top-0 z-10">
                              <tr className="border-b border-border/60 bg-muted/90 backdrop-blur">
                                <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap">Referência</th>
                                <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap">Descrição</th>
                                <th className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">Vendas (Rede)</th>
                                <th className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">Entradas (Rede)</th>
                                <th className={`px-4 py-3 text-right whitespace-nowrap ${giroView === "estoqueTotal" ? "font-black text-[#0F172A] border-l border-border/60" : "font-semibold text-[#0F172A]"}`}>Estoque (Rede)</th>
                                <th className={`px-4 py-3 text-right whitespace-nowrap ${giroView === "produtoTotal" ? "font-black text-[#0F172A] border-l border-border/60" : "font-semibold text-[#0F172A]"}`}>Giro</th>
                              </tr>
                            </thead>
                            <tbody>
                              {giroProdutoTotalRows.map((r, i) => (
                                <tr key={r.referencia} className={`border-b border-border/40 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-muted/10"} hover:bg-blue-50/50 transition-colors`}>
                                  <td className="px-4 py-2.5 font-medium text-[#0F172A] whitespace-nowrap">{r.referencia}</td>
                                  <td className="px-4 py-2.5 text-muted-foreground max-w-64 truncate">{r.descricao}</td>
                                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">{r.vendas.toLocaleString("pt-BR")}</td>
                                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">{r.entradas.toLocaleString("pt-BR")}</td>
                                  <td className={`px-4 py-2.5 text-right tabular-nums ${giroView === "estoqueTotal" ? "font-bold text-[#0F172A] border-l border-border/60" : "text-muted-foreground"}`}>{r.estoque.toLocaleString("pt-BR")}</td>
                                  <td className={`px-4 py-2.5 text-right tabular-nums ${giroView === "produtoTotal" ? "font-bold text-[#0F172A] border-l border-border/60" : "text-muted-foreground"}`}>{pct(r.giro)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {giroProdutoTotalRows.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground text-sm">Nenhum resultado para essa busca</div>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-border/60 bg-white shadow-sm overflow-auto max-h-[600px]">
                          <table className="w-full text-sm">
                            <thead className="sticky top-0 z-10">
                              <tr className="border-b border-border/60 bg-muted/90 backdrop-blur">
                                <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap">Referência</th>
                                <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap">Descrição</th>
                                <th className="px-4 py-3 text-left font-semibold text-[#0F172A] whitespace-nowrap">Loja</th>
                                <th className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">Vendas</th>
                                <th className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">Entradas</th>
                                <th className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${giroView === "estoque" ? "font-black text-[#0F172A] border-l border-border/60" : "text-[#0F172A]"}`}>Estoque</th>
                                <th className={`px-4 py-3 text-right whitespace-nowrap ${giroView === "produto" ? "font-black text-[#0F172A] border-l border-border/60" : "font-semibold text-[#0F172A]"}`}>Giro</th>
                              </tr>
                            </thead>
                            <tbody>
                              {giroProdutoRows.map((r, i) => (
                                <tr key={`${r.referencia}-${r.loja}`} className={`border-b border-border/40 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-muted/10"} hover:bg-blue-50/50 transition-colors`}>
                                  <td className="px-4 py-2.5 font-medium text-[#0F172A] whitespace-nowrap">{r.referencia}</td>
                                  <td className="px-4 py-2.5 text-muted-foreground max-w-56 truncate">{r.descricao}</td>
                                  <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">{r.loja}</td>
                                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">{r.vendas}</td>
                                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums">{r.entradas}</td>
                                  <td className={`px-4 py-2.5 text-right tabular-nums ${giroView === "estoque" ? "font-bold text-[#0F172A] border-l border-border/60" : "text-muted-foreground"}`}>{r.estoque}</td>
                                  <td className={`px-4 py-2.5 text-right tabular-nums ${giroView === "produto" ? "font-bold text-[#0F172A] border-l border-border/60" : "text-muted-foreground"}`}>{pct(r.giro)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {giroProdutoRows.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground text-sm">Nenhum resultado para essa busca</div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

          </Tabs>
        </main>
      </div>
    </AdminRoute>
  )
}
