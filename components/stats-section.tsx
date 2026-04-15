import { Award, TrendingUp, Package } from "lucide-react"

export function StatsSection() {
  const stats = [
    {
      icon: Award,
      value: "6+",
      label: "Anos de Mercado",
    },
    {
      icon: TrendingUp,
      value: "15+",
      label: "Anos de Experiência",
    },
    {
      icon: Package,
      value: "1000+",
      label: "Produtos Ativos",
    },
  ]

  return (
    <section className="bg-gradient-to-r from-[#0F172A] to-[#24739A] py-16 md:py-20">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8"
            >
              <div className="flex justify-center mb-4">
                <div className="rounded-full bg-primary/20 p-4">
                  <stat.icon className="h-8 w-8 text-primary" />
                </div>
              </div>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.value}</div>
              <div className="text-white/80 text-sm md:text-base">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
