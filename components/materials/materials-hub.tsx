"use client"

import { useEffect, useMemo, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { ClientHeader } from "@/components/client-header"
import { BrandCard, latestDate } from "@/components/brand-card"
import { BRAND_THEMES } from "@/lib/brand-themes"
import { getMarketingMaterials, materialSection, type MarketingMaterial, type MaterialSection } from "@/lib/marketing"
import { SECTION_META } from "./material-config"

/** Brand grid for /marketing and /treinamentos, same layout as /catalogs. */
export function MaterialsHub({ section }: { section: MaterialSection }) {
  const meta = SECTION_META[section]
  const [materials, setMaterials] = useState<MarketingMaterial[]>([])

  useEffect(() => {
    getMarketingMaterials().then((all) => setMaterials(all.filter((m) => materialSection(m.type) === section)))
  }, [section])

  const byBrand = useMemo(() => {
    const map = new Map<string, MarketingMaterial[]>()
    for (const m of materials) map.set(m.brand, [...(map.get(m.brand) ?? []), m])
    return map
  }, [materials])

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8F9FA]">
        <ClientHeader />

        <main className="container px-4 md:px-6 py-8 md:py-12 space-y-10">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/70">
              Área Restrita · Representações Kawailoa
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] leading-tight">{meta.title}</h2>
            <p className="text-sm text-muted-foreground max-w-lg">
              {meta.description}
              {materials.length > 0 && (
                <span className="ml-1 font-medium text-foreground">
                  {materials.length} {materials.length > 1 ? meta.countLabel[1] : meta.countLabel[0]} disponíve{materials.length > 1 ? "is" : "l"}.
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {BRAND_THEMES.map((brand) => {
              const items = byBrand.get(brand.name) ?? []
              return (
                <BrandCard
                  key={brand.slug}
                  brand={brand}
                  href={`/${section}/${brand.slug}`}
                  count={items.length}
                  countLabel={meta.countLabel}
                  lastUpdated={latestDate(items)}
                  ctaLabel={meta.ctaLabel}
                  icon={meta.icon}
                />
              )
            })}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
