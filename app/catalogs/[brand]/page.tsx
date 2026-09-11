"use client"

import Image from "next/image"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { ArrowLeft, FileText, ExternalLink, BookOpen } from "lucide-react"
import Link from "next/link"
import { useEffect, useState, use } from "react"
import { getCatalogsByBrand, type CatalogItem } from "@/lib/catalogs"

const BRAND_THEMES: Record<string, { banner: string; accent: string; label: string }> = {
  volcom: { banner: "from-red-700 via-red-800 to-red-950", accent: "text-red-400", label: "VOL" },
  "hang-loose": { banner: "from-sky-600 via-sky-700 to-blue-900", accent: "text-sky-400", label: "HL" },
  hurley: { banner: "from-cyan-600 via-cyan-700 to-slate-800", accent: "text-cyan-400", label: "HUR" },
  rusty: { banner: "from-orange-600 via-orange-700 to-orange-950", accent: "text-orange-400", label: "RST" },
  vissla: { banner: "from-emerald-600 via-emerald-700 to-emerald-950", accent: "text-emerald-400", label: "VSL" },
  okdok: { banner: "from-violet-600 via-violet-700 to-violet-950", accent: "text-violet-400", label: "OKD" },
  times: { banner: "from-amber-600 via-amber-700 to-amber-950", accent: "text-amber-400", label: "TIMES" },
}

const DEFAULT_THEME = { banner: "from-slate-600 to-slate-900", accent: "text-slate-300", label: "KWL" }

export default function BrandCatalogPage({ params }: { params: Promise<{ brand: string }> }) {
  const resolvedParams = use(params)
  const brand = resolvedParams.brand
  const [catalogs, setCatalogs] = useState<CatalogItem[]>([])

  const brandName = brand
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  const theme = BRAND_THEMES[brand] ?? DEFAULT_THEME

  useEffect(() => {
    getCatalogsByBrand(brandName).then(setCatalogs)
  }, [brandName])

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8F9FA]">

        {/* Brand header */}
        <div className={`bg-linear-to-br ${theme.banner} relative overflow-hidden`}>
          {/* Decorative label */}
          <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[8rem] font-black text-white/8 select-none pointer-events-none leading-none tracking-tighter hidden md:block">
            {theme.label}
          </span>

          <div className="container px-4 md:px-6 py-8 md:py-10 relative z-10">
            <Button variant="ghost" size="sm" asChild className="text-white/80 hover:text-white hover:bg-white/10 mb-5 -ml-1">
              <Link href="/catalogs">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Todas as marcas
              </Link>
            </Button>

            <div className="space-y-1.5">
              <Image src="/logo-white.png" alt="Kawailoa" width={110} height={40} className="h-8 w-auto object-contain mb-3 opacity-90" />
              <h1 className="text-3xl md:text-4xl font-black text-white leading-tight">
                {brandName}
              </h1>
              <p className="text-sm text-white/70">
                {catalogs.length > 0
                  ? `${catalogs.length} catálogo${catalogs.length > 1 ? "s" : ""} disponíve${catalogs.length > 1 ? "is" : "l"}`
                  : "Nenhum catálogo disponível no momento"}
              </p>
            </div>
          </div>
        </div>

        <main className="container px-4 md:px-6 py-8 md:py-10">
          {catalogs.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {catalogs.map((catalog) => (
                <div
                  key={catalog.id}
                  className="group rounded-xl overflow-hidden border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
                >
                  {/* Document cover */}
                  <div className={`bg-linear-to-br ${theme.banner} h-36 relative flex flex-col items-center justify-center gap-2 overflow-hidden p-4`}>
                    <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.03)_10px,rgba(255,255,255,0.03)_20px)]" />
                    <FileText className="h-10 w-10 text-white/80 relative z-10" />
                    <p className="relative z-10 text-white font-bold text-sm text-center line-clamp-2 leading-snug px-2">
                      {catalog.title}
                    </p>
                  </div>

                  {/* Card body */}
                  <div className="p-4 flex flex-col flex-1 space-y-3">
                    {catalog.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {catalog.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-auto pt-1">
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-medium text-muted-foreground/80 truncate max-w-35">
                          {catalog.fileName}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60">
                          {new Date(catalog.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <a
                        href={catalog.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold px-3.5 py-2 transition-colors`}
                      >
                        <ExternalLink className="h-3 w-3" />
                        Abrir PDF
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <BookOpen className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">Nenhum catálogo disponível</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                Os catálogos de {brandName} serão adicionados em breve pela equipe Kawailoa.
              </p>
              <Button asChild variant="outline">
                <Link href="/catalogs">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar às marcas
                </Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  )
}
