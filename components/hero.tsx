import { Button } from "@/components/ui/button"
import Link from "next/link"
import { UserPlus, FolderOpen } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden min-h-screen flex items-center justify-center pt-32 pb-20 animate-fade-in">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2070')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/65" />
      </div>

      <div className="container relative z-10 text-center px-4">
        <p className="text-white/70 text-sm md:text-base uppercase tracking-[0.3em] font-medium mb-6">
          Representação Comercial
        </p>

        <h1 className="hero-title text-white mb-2 leading-none">MODA &</h1>
        <h1 className="hero-title mb-8 leading-none">
          <span className="gradient-text-gold">ACESSÓRIOS</span>
        </h1>

        <p className="text-lg md:text-xl text-white/85 text-balance mb-10 max-w-2xl mx-auto font-light">
          Conectamos marcas selecionadas aos melhores pontos de venda,
          com atendimento personalizado e catálogos exclusivos para revendedores.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Button
            asChild
            size="lg"
            className="text-base bg-gradient-to-r from-amber-400 to-yellow-600 hover:from-amber-500 hover:to-yellow-700 text-black font-semibold rounded-full px-8 gap-2 border-0"
          >
            <Link href="#seja-revendedor">
              <UserPlus className="h-5 w-5" />
              Quero ser revendedor
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="text-base bg-transparent text-white border-2 border-white/70 hover:bg-white/10 rounded-full px-8 gap-2"
          >
            <Link href="/login">
              <FolderOpen className="h-5 w-5" />
              Ver Catálogos
            </Link>
          </Button>
        </div>

        <div className="flex flex-col items-center gap-3 scroll-indicator">
          <span className="text-white/60 text-sm font-medium tracking-widest uppercase">
            Conheça nossas marcas
          </span>
          <div className="relative w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-white/70 rounded-full animate-scroll" />
          </div>
        </div>
      </div>
    </section>
  )
}
