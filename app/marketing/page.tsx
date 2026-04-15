"use client"

import Image from "next/image"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { logout, getRole } from "@/lib/auth"
import { getMarketingMaterials, MATERIAL_TYPES, type MarketingMaterial } from "@/lib/marketing"
import { BRANDS } from "@/lib/products"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect, useState, useMemo } from "react"
import {
  LogOut,
  Settings,
  ExternalLink,
  ImageIcon,
  Megaphone,
  BookOpen,
  Share2,
  Play,
  Palette,
  FileText,
  X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

const TYPE_CONFIG: Record<string, { icon: LucideIcon; color: string; bg: string; border: string }> = {
  "Fotos de Produto": { icon: ImageIcon,  color: "text-blue-600",   bg: "bg-blue-50",    border: "border-blue-200" },
  "Campanha":         { icon: Megaphone,  color: "text-orange-600", bg: "bg-orange-50",  border: "border-orange-200" },
  "Lookbook":         { icon: BookOpen,   color: "text-violet-600", bg: "bg-violet-50",  border: "border-violet-200" },
  "Mídias Sociais":   { icon: Share2,     color: "text-pink-600",   bg: "bg-pink-50",    border: "border-pink-200" },
  "Vídeos":           { icon: Play,       color: "text-green-600",  bg: "bg-green-50",   border: "border-green-200" },
  "Guia de Estilo":   { icon: Palette,    color: "text-teal-600",   bg: "bg-teal-50",    border: "border-teal-200" },
  "Outros":           { icon: FileText,   color: "text-slate-600",  bg: "bg-slate-50",   border: "border-slate-200" },
}

export default function MarketingPage() {
  const router = useRouter()
  const [materials, setMaterials] = useState<MarketingMaterial[]>([])
  const [userRole, setUserRole] = useState<string | null>(null)
  const [filterBrand, setFilterBrand] = useState("all")
  const [filterType, setFilterType] = useState("all")

  useEffect(() => {
    setUserRole(getRole())
    getMarketingMaterials().then(setMaterials)
  }, [])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const filtered = useMemo(() => {
    return materials.filter((m) => {
      const matchBrand = filterBrand === "all" || m.brand === filterBrand
      const matchType  = filterType  === "all" || m.type  === filterType
      return matchBrand && matchType
    })
  }, [materials, filterBrand, filterType])

  const hasActiveFilters = filterBrand !== "all" || filterType !== "all"

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8F9FA]">

        {/* Header */}
        <header className="border-b border-border/40 bg-white sticky top-0 z-40 shadow-sm">
          <div className="container px-4 md:px-6 flex h-16 items-center justify-between">
            <div className="flex items-center gap-4">
              <Image src="/logo-dark.png" alt="Kawailoa" width={110} height={40} className="h-9 w-auto object-contain" priority />
              {/* Client-area nav */}
              <nav className="hidden sm:flex items-center gap-1 ml-2">
                <Link href="/catalogs" className="text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md hover:bg-muted transition-colors">
                  Catálogos
                </Link>
                <Link href="/marketing" className="text-xs font-medium text-[#0F172A] bg-muted px-3 py-1.5 rounded-md">
                  Marketing
                </Link>
                <Link href="/pronta-entrega" className="text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md hover:bg-muted transition-colors">
                  Pronta Entrega
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-1.5">
              {userRole === "admin" && (
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/admin">
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline ml-1.5">Admin</span>
                  </Link>
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline ml-1.5">Sair</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="container px-4 md:px-6 py-8 md:py-12 space-y-8">

          {/* Page title */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/70">
              Área Restrita · Kawailoa
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-[#0F172A]">
              Material de Marketing
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg">
              Fotos de produto, campanhas, lookbooks e materiais de divulgação das marcas representadas.
              {materials.length > 0 && (
                <span className="ml-1 font-medium text-foreground">
                  {materials.length} material{materials.length !== 1 ? "is" : ""} disponíve{materials.length !== 1 ? "is" : "l"}.
                </span>
              )}
            </p>
          </div>

          {/* Filter bar */}
          {materials.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <Select value={filterBrand} onValueChange={setFilterBrand}>
                <SelectTrigger className={`h-9 w-48 text-sm ${filterBrand !== "all" ? "border-primary/60 bg-primary/5 text-primary font-medium" : "bg-white"}`}>
                  <SelectValue placeholder="Todas as marcas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as marcas</SelectItem>
                  {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className={`h-9 w-52 text-sm ${filterType !== "all" ? "border-primary/60 bg-primary/5 text-primary font-medium" : "bg-white"}`}>
                  <SelectValue placeholder="Todos os tipos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  {MATERIAL_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => { setFilterBrand("all"); setFilterType("all") }}
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                  Limpar filtros
                </button>
              )}

              {hasActiveFilters && (
                <span className="text-xs text-muted-foreground ml-auto">
                  {filtered.length} de {materials.length} material{materials.length !== 1 ? "is" : ""}
                </span>
              )}
            </div>
          )}

          {/* Materials grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((material) => {
                const config = TYPE_CONFIG[material.type] ?? TYPE_CONFIG["Outros"]
                const Icon = config.icon
                return (
                  <div
                    key={material.id}
                    className="group rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
                  >
                    {/* Card top — type color accent */}
                    <div className={`${config.bg} ${config.border} border-b px-4 py-3 flex items-center justify-between`}>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${config.color}`}>
                        <Icon className="h-3.5 w-3.5" />
                        {material.type}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-medium">
                        {material.brand}
                      </span>
                    </div>

                    {/* Card body */}
                    <div className="p-4 flex flex-col flex-1 gap-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm text-[#0F172A] leading-snug">
                          {material.title}
                        </h3>
                        {material.collection && (
                          <p className="text-[11px] text-muted-foreground/70 mt-0.5 font-medium">
                            {material.collection}
                          </p>
                        )}
                        {material.description && (
                          <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                            {material.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-border/40">
                        <span className="text-[10px] text-muted-foreground/60">
                          {new Date(material.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                        <a
                          href={material.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:text-primary transition-colors"
                        >
                          Acessar
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : materials.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">Nenhum material disponível</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Os materiais de marketing serão adicionados em breve pela equipe Kawailoa.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
                <X className="h-6 w-6 text-muted-foreground/40" />
              </div>
              <h3 className="text-base font-bold text-foreground mb-1">Nenhum material encontrado</h3>
              <p className="text-sm text-muted-foreground mb-3">Nenhum material corresponde aos filtros selecionados.</p>
              <button
                type="button"
                onClick={() => { setFilterBrand("all"); setFilterType("all") }}
                className="text-sm font-semibold text-primary hover:underline underline-offset-4"
              >
                Limpar filtros
              </button>
            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  )
}
