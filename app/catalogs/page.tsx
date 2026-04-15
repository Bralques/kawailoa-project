"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { logout, getRole } from "@/lib/auth"
import { getCatalogs, type CatalogItem } from "@/lib/catalogs"
import { useRouter } from "next/navigation"
import { LogOut, Package, ExternalLink, Settings, BookOpen, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

const BRAND_CARDS = [
  {
    name: "Volcom",
    slug: "volcom",
    description: "Coleções completas, do básico ao lifestyle.",
    banner: "from-red-700 via-red-800 to-red-950",
    dot: "bg-red-400",
    label: "VOL",
  },
  {
    name: "Hang Loose",
    slug: "hang-loose",
    description: "Linha surfwear com o DNA brasileiro.",
    banner: "from-sky-600 via-sky-700 to-blue-900",
    dot: "bg-sky-400",
    label: "HL",
  },
  {
    name: "Hurley",
    slug: "hurley",
    description: "Performance e estilo para praia e rua.",
    banner: "from-cyan-600 via-cyan-700 to-slate-800",
    dot: "bg-cyan-400",
    label: "HUR",
  },
  {
    name: "Rusty",
    slug: "rusty",
    description: "Street, surf e coleções especiais.",
    banner: "from-orange-600 via-orange-700 to-orange-950",
    dot: "bg-orange-400",
    label: "RST",
  },
  {
    name: "Vissla",
    slug: "vissla",
    description: "Design moderno com foco em conforto.",
    banner: "from-emerald-600 via-emerald-700 to-emerald-950",
    dot: "bg-emerald-400",
    label: "VSL",
  },
  {
    name: "Okdok",
    slug: "okdok",
    description: "Peças casuais para o dia a dia.",
    banner: "from-violet-600 via-violet-700 to-violet-950",
    dot: "bg-violet-400",
    label: "OKD",
  },
] as const

export default function CatalogsPage() {
  const router = useRouter()
  const [catalogs, setCatalogs] = useState<CatalogItem[]>([])
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    setUserRole(getRole())
    getCatalogs().then(setCatalogs)
  }, [])

  const catalogsByBrand = useMemo(() => {
    const map = new Map<string, CatalogItem[]>()
    for (const catalog of catalogs) {
      const list = map.get(catalog.brand) ?? []
      list.push(catalog)
      map.set(catalog.brand, list)
    }
    return map
  }, [catalogs])

  const totalCatalogs = catalogs.length

  const handleLogout = () => {
    logout()
    router.push("/")
  }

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
                <Link href="/catalogs" className="text-xs font-medium text-[#0F172A] bg-muted px-3 py-1.5 rounded-md">
                  Catálogos
                </Link>
                <Link href="/marketing" className="text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md hover:bg-muted transition-colors">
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

        <main className="container px-4 md:px-6 py-8 md:py-12 space-y-10">

          {/* Page title */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/70">
              Área Restrita · Representações Kawailoa
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] leading-tight">
              Catálogos das marcas
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg">
              Acesse os PDFs oficiais de cada marca. Coleções atualizadas pela equipe Kawailoa.
              {totalCatalogs > 0 && (
                <span className="ml-1 font-medium text-foreground">
                  {totalCatalogs} catálogo{totalCatalogs > 1 ? "s" : ""} disponíveis.
                </span>
              )}
            </p>
          </div>

          {/* Brand grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {BRAND_CARDS.map((brand) => {
              const brandCatalogs = catalogsByBrand.get(brand.name) ?? []
              const count = brandCatalogs.length
              const lastAdded = brandCatalogs
                .slice()
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
              const hasContent = count > 0

              return (
                <div
                  key={brand.slug}
                  className="group rounded-xl overflow-hidden border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                >
                  {/* Color banner */}
                  <div className={`h-28 bg-linear-to-br ${brand.banner} relative overflow-hidden flex items-end p-4`}>
                    {/* Decorative brand label */}
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[5rem] font-black text-white/10 select-none pointer-events-none leading-none tracking-tighter">
                      {brand.label}
                    </span>
                    {/* Status badge */}
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 border border-white/10">
                        {hasContent ? (
                          <>
                            <span className={`w-1.5 h-1.5 rounded-full ${brand.dot} inline-block`} />
                            {count} catálogo{count > 1 ? "s" : ""}
                          </>
                        ) : (
                          "Em breve"
                        )}
                      </span>
                    </div>
                    {/* Brand name */}
                    <h3 className="relative z-10 text-2xl font-black text-white tracking-tight leading-none drop-shadow-sm">
                      {brand.name}
                    </h3>
                  </div>

                  {/* Card body */}
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-muted-foreground leading-relaxed">{brand.description}</p>

                    {lastAdded && (
                      <p className="text-[10px] text-muted-foreground/70 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                        Atualizado em {new Date(lastAdded.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    )}

                    <Link
                      href={`/catalogs/${brand.slug}`}
                      className={`flex items-center justify-between w-full rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all ${
                        hasContent
                          ? "bg-[#0F172A] text-white hover:bg-[#1E293B] group-hover:gap-2"
                          : "bg-muted text-muted-foreground cursor-not-allowed pointer-events-none opacity-50"
                      }`}
                      aria-disabled={!hasContent}
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5" />
                        {hasContent ? "Ver catálogos" : "Indisponível"}
                      </span>
                      {hasContent && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pronta Entrega CTA */}
          <div className="rounded-xl border border-border/60 bg-white p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-[#0F172A] text-sm">Pronta Entrega</h3>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-sm">
                  Estoque disponível para envio imediato. Confira os produtos das marcas representadas.
                </p>
              </div>
            </div>
            <Button asChild size="sm" className="shrink-0 w-full sm:w-auto">
              <Link href="/pronta-entrega">
                Acessar loja
                <ExternalLink className="ml-2 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

        </main>
      </div>
    </ProtectedRoute>
  )
}
