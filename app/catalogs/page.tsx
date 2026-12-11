"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { logout, getRole } from "@/lib/auth"
import { getCatalogs, type CatalogItem } from "@/lib/catalogs"
import { useRouter } from "next/navigation"
import { LogOut, Package, ExternalLink, Settings, BookOpen } from "lucide-react"
import { BRAND_THEMES } from "@/lib/brand-themes"
import { BrandCard, latestDate } from "@/components/brand-card"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ClientNav } from "@/components/client-nav"
import { ClientProfileBadge } from "@/components/client-profile-badge"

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
              <ClientNav />
            </div>
            <div className="flex items-center gap-2">
              <ClientProfileBadge />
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
              Catálogos e planilhas das marcas
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg">
              Acesse os catálogos em PDF e as planilhas de cada marca. Atualizados pela equipe Kawailoa.
              {totalCatalogs > 0 && (
                <span className="ml-1 font-medium text-foreground">
                  {totalCatalogs} arquivo{totalCatalogs > 1 ? "s" : ""} disponíve{totalCatalogs > 1 ? "is" : "l"}.
                </span>
              )}
            </p>
          </div>

          {/* Brand grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {BRAND_THEMES.map((brand) => {
              const brandCatalogs = catalogsByBrand.get(brand.name) ?? []
              return (
                <BrandCard
                  key={brand.slug}
                  brand={brand}
                  href={`/catalogs/${brand.slug}`}
                  count={brandCatalogs.length}
                  countLabel={["arquivo", "arquivos"]}
                  lastUpdated={latestDate(brandCatalogs)}
                  ctaLabel="Ver catálogos e planilhas"
                  icon={BookOpen}
                />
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
              <Link href="https://b2b.surfco.com.br" target="_blank" rel="noopener noreferrer">
                Acessar Portal B2B
                <ExternalLink className="ml-2 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

        </main>
      </div>
    </ProtectedRoute>
  )
}
