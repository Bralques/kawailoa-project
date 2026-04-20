import { Award, TrendingUp, Package } from "lucide-react"

const stats = [
  {
    icon: Award,
    value: "6+",
    label: "Anos de Mercado",
    description: "Construindo relações sólidas com revendedores em todo o Brasil",
    color: "text-blue-400",
    bg: "bg-blue-400/15",
  },
  {
    icon: TrendingUp,
    value: "15+",
    label: "Anos de Experiência",
    description: "Expertise no segmento de moda, acessórios e representação comercial",
    color: "text-amber-400",
    bg: "bg-amber-400/15",
  },
  {
    icon: Package,
    value: "1000+",
    label: "Produtos Ativos",
    description: "Portfólio diversificado cobrindo confecção, acessórios e óculos",
    color: "text-emerald-400",
    bg: "bg-emerald-400/15",
  },
]

export function StatsSection() {
  return (
    <section className="bg-[#0F172A] py-16 md:py-24 relative overflow-hidden">
      {/* Decorative blur circles */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container max-w-6xl mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <p className="text-xs uppercase tracking-[0.25em] text-blue-400 font-semibold mb-3">
            Kawailoa em Números
          </p>
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            Por que escolher a Kawailoa?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 rounded-2xl overflow-hidden">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-[#0F172A] px-8 py-10 md:py-12 flex flex-col items-center text-center group hover:bg-white/5 transition-colors duration-300"
            >
              <div className={`${stat.bg} rounded-2xl p-4 mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`h-7 w-7 ${stat.color}`} />
              </div>

              <div className={`text-5xl md:text-6xl font-black mb-2 ${stat.color}`}>
                {stat.value}
              </div>

              <div className="text-white font-semibold text-base md:text-lg mb-3">
                {stat.label}
              </div>

              <p className="text-white/50 text-sm leading-relaxed max-w-50">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
