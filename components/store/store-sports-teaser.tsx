import Link from "next/link"
import { ArrowRight, Trophy } from "lucide-react"

export function StoreSportsTeaser() {
  return (
    <section className="py-14 md:py-20 bg-[#0F172A]">
      <div className="container mx-auto px-4 md:px-6">
        <Link
          href="/pronta-entrega/sports"
          className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors flex flex-col sm:flex-row items-center justify-between gap-6 p-8 md:p-10"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-amber-400/10 flex items-center justify-center shrink-0">
              <Trophy className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-amber-400 font-semibold mb-1">
                Nova Linha
              </p>
              <h2 className="text-xl md:text-2xl font-bold text-white">Kawai Sports</h2>
              <p className="text-white/60 text-sm mt-1">Produtos oficiais dos maiores clubes do país.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 bg-white text-[#0F172A] rounded-full px-6 py-3 text-sm font-semibold shrink-0 group-hover:bg-white/90 transition-colors">
            Ver Kawai Sports
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </section>
  )
}
