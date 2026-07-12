import Link from "next/link"
import { BRANDS } from "@/lib/products"

export function StoreBrands() {
  return (
    <section className="py-14 md:py-20 bg-white border-y border-border/60">
      <div className="container mx-auto px-4 md:px-6">
        <p className="text-center text-xs uppercase tracking-[0.25em] text-muted-foreground font-semibold mb-8">
          Marcas Disponiveis na Loja
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
          {BRANDS.map((brand) => (
            <Link
              key={brand}
              href={`/pronta-entrega/produtos?marca=${encodeURIComponent(brand)}`}
              className="px-5 py-2.5 rounded-full border border-border/60 text-sm font-semibold text-[#0F172A] hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
