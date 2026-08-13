import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SPORTS_BRANDS } from "@/lib/products"

export function StoreKawaiSports() {
  return (
    <section className="py-16 md:py-24 bg-[#0F172A]">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-amber-400 font-semibold mb-3">
            Linha Esportiva
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">Kawai Sports</h2>
          <p className="text-white/60 max-w-xl mx-auto mt-3">
            Produtos oficiais dos maiores clubes do país.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 md:gap-6">
          {SPORTS_BRANDS.map((clube) => (
            <Link
              key={clube}
              href={`/pronta-entrega/produtos?marca=${encodeURIComponent(clube)}`}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors p-8 flex flex-col items-center text-center gap-4"
            >
              <span className="text-2xl md:text-3xl font-black text-white tracking-tight">{clube}</span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400">
                Ver produtos
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
