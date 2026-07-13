import { Truck, ShieldCheck, MessageCircle } from "lucide-react"

const PERKS = [
  { icon: Truck, title: "Envio para todo o Brasil", desc: "Pronta entrega, sem espera de fabrica" },
  { icon: ShieldCheck, title: "Produtos 100% originais", desc: "Direto das marcas que representamos" },
  { icon: MessageCircle, title: "Atendimento direto", desc: "Duvidas? Fale com a nossa equipe" },
]

export function StorePerks() {
  return (
    <section className="bg-[#0F172A] py-8 md:py-10">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid sm:grid-cols-3 gap-6 md:gap-8">
          {PERKS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3 justify-center sm:justify-start">
              <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm">{title}</h3>
                <p className="text-white/50 text-xs mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
