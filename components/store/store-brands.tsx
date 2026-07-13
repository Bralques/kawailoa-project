import Link from "next/link"
import { BRANDS } from "@/lib/products"

export function StoreBrands() {
  return (
    <section className="py-14 md:py-20 bg-[#F8F9FA] border-y border-border/60">
      <div className="container mx-auto px-4 md:px-6">
        <p className="text-center text-xs uppercase tracking-[0.25em] text-muted-foreground font-semibold mb-8 md:mb-10">
          Marcas Disponiveis na Loja
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 md:gap-x-12">
          {BRANDS.map((brand) => (
            <Link
              key={brand}
              href={`/pronta-entrega/produtos?marca=${encodeURIComponent(brand)}`}
              className="text-xl md:text-2xl font-black uppercase tracking-tight text-[#0F172A]/70 hover:text-[#0F172A] transition-colors"
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
