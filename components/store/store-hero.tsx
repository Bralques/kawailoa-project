import Link from "next/link"
import { ArrowRight } from "lucide-react"

const PANELS = [
  {
    image: "https://images.unsplash.com/photo-1502933691298-84fc14542831?q=80&w=1400",
    eyebrow: "Novidades",
    title: "SURF COLLECTION",
    cta: "Comprar Novidades",
    href: "/pronta-entrega/produtos",
  },
  {
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1400",
    eyebrow: "Estilo de Rua",
    title: "STREET & SURF",
    cta: "Ver Categorias",
    href: "#categorias",
  },
]

export function StoreHero() {
  return (
    <section className="relative flex flex-col md:flex-row pt-16">
      {PANELS.map((panel) => (
        <Link
          key={panel.title}
          href={panel.href}
          className="group relative flex-1 min-h-[55vh] md:min-h-[80vh] overflow-hidden flex items-end justify-start p-8 md:p-12"
        >
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url('${panel.image}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />

          <div className="relative z-10 text-white">
            <p className="text-xs uppercase tracking-[0.25em] font-medium mb-2 text-white/80">
              {panel.eyebrow}
            </p>
            <h2 className="text-3xl md:text-5xl font-black mb-5 leading-none">{panel.title}</h2>
            <span className="inline-flex items-center gap-2 bg-white text-[#0F172A] rounded-full px-6 py-3 text-sm font-semibold group-hover:bg-white/90 transition-colors">
              {panel.cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </section>
  )
}
