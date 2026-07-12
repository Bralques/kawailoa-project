import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Truck, ShieldCheck, MessageCircle } from "lucide-react"

const PERKS = [
  { icon: Truck, title: "Envio para todo o Brasil", desc: "Pronta entrega, sem espera de fabrica" },
  { icon: ShieldCheck, title: "Produtos 100% originais", desc: "Direto das marcas que representamos" },
  { icon: MessageCircle, title: "Atendimento direto", desc: "Duvidas? Fale com a nossa equipe" },
]

export function StorePromoBanner() {
  return (
    <section
      className="relative overflow-hidden py-14 md:py-20"
      style={{ background: "linear-gradient(120deg, #0F172A 0%, #24739A 55%, #0F172A 100%)" }}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid sm:grid-cols-3 gap-8 mb-12">
          {PERKS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center gap-3">
              <div className="h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm md:text-base">{title}</h3>
                <p className="text-white/60 text-xs md:text-sm mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Nao encontrou o que procurava?</h2>
          <p className="text-white/70 mb-6 max-w-xl mx-auto">
            Fale direto com a gente e te ajudamos a encontrar o produto certo.
          </p>
          <Button
            asChild
            size="lg"
            className="bg-white text-[#0F172A] hover:bg-white/90 font-semibold rounded-full px-8"
          >
            <Link href="/representacao#contato">Falar com a Kawailoa</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
