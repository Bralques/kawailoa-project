import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { BrandTheme } from "@/lib/brand-themes"
import { BrandBackdrop, BrandLogo } from "@/components/brand-banner"

/**
 * Brand tile used in the restricted area hubs (catálogos, marketing,
 * treinamentos): colored banner with the brand logo, count badge and CTA.
 */
export function BrandCard({
  brand,
  href,
  count,
  countLabel,
  lastUpdated,
  ctaLabel,
  icon: Icon,
}: {
  brand: BrandTheme
  href: string
  count: number
  /** Singular/plural noun shown in the badge, e.g. ["catálogo", "catálogos"] */
  countLabel: [string, string]
  lastUpdated?: string
  ctaLabel: string
  icon: LucideIcon
}) {
  const hasContent = count > 0

  return (
    <div className="group rounded-xl overflow-hidden border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <BrandBackdrop brand={brand} className="h-28 flex items-end p-4">
        {/* Status badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 border border-white/10">
            {hasContent ? (
              <>
                <span className={`w-1.5 h-1.5 rounded-full ${brand.dot} inline-block`} />
                {count} {count > 1 ? countLabel[1] : countLabel[0]}
              </>
            ) : (
              "Em breve"
            )}
          </span>
        </div>
        {/* Logo */}
        <div className="absolute top-3 right-3 z-10">
          <BrandLogo brand={brand} />
        </div>
        {/* Brand name */}
        <h3 className="relative z-10 text-2xl font-black text-white tracking-tight leading-none drop-shadow-sm">
          {brand.name}
        </h3>
      </BrandBackdrop>

      <div className="p-4 space-y-3">
        <p className="text-xs text-muted-foreground leading-relaxed">{brand.description}</p>

        {lastUpdated && (
          <p className="text-[10px] text-muted-foreground/70 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
            Atualizado em {new Date(lastUpdated).toLocaleDateString("pt-BR")}
          </p>
        )}

        <Link
          href={href}
          className={`flex items-center justify-between w-full rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all ${
            hasContent
              ? "bg-[#0F172A] text-white hover:bg-[#1E293B] group-hover:gap-2"
              : "bg-muted text-muted-foreground cursor-not-allowed pointer-events-none opacity-50"
          }`}
          aria-disabled={!hasContent}
        >
          <span className="flex items-center gap-2">
            <Icon className="h-3.5 w-3.5" />
            {hasContent ? ctaLabel : "Indisponível"}
          </span>
          {hasContent && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
        </Link>
      </div>
    </div>
  )
}

/** Latest createdAt among items, or undefined. */
export function latestDate(items: { createdAt: string }[]): string | undefined {
  let latest: string | undefined
  for (const item of items) {
    if (!latest || new Date(item.createdAt) > new Date(latest)) latest = item.createdAt
  }
  return latest
}
