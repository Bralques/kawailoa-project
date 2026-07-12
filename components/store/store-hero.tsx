import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ShoppingBag, ArrowDown } from "lucide-react"

export function StoreHero() {
  return (
    <section className="relative overflow-hidden min-h-[85vh] flex items-center justify-center pt-24 pb-16 animate-fade-in">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/70" />
      </div>

      <div className="container relative z-10 text-center px-4">
        <p className="text-white/70 text-xs md:text-sm uppercase tracking-[0.25em] font-medium mb-4 md:mb-6">
          Kawailoa Store
        </p>

        <h1 className="hero-title text-white mb-2 leading-none">NOVA</h1>
        <h1 className="hero-title mb-6 md:mb-8 leading-none">
          <span className="gradient-text">COLECAO</span>
        </h1>

        <p className="text-sm md:text-lg text-white/85 text-balance mb-8 md:mb-10 max-w-xl md:max-w-2xl mx-auto font-light px-2">
          Produtos originais das melhores marcas de surf e streetwear, com pronta entrega para todo o Brasil.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center items-center mb-12 md:mb-16">
          <Button
            asChild
            size="lg"
            className="text-base bg-linear-to-r from-[#F59E0B] to-[#D97706] hover:from-[#D97706] hover:to-[#F59E0B] text-white font-semibold rounded-full px-8 gap-2 border-0"
          >
            <Link href="/pronta-entrega/produtos">
              <ShoppingBag className="h-5 w-5" />
              Comprar agora
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="text-base bg-transparent text-white border-2 border-white/70 hover:bg-white/10 rounded-full px-8 gap-2"
          >
            <a href="#categorias">
              Ver categorias
            </a>
          </Button>
        </div>

        <div className="flex flex-col items-center gap-3 scroll-indicator">
          <span className="text-white/60 text-sm font-medium tracking-widest uppercase">
            Explore a loja
          </span>
          <ArrowDown className="h-5 w-5 text-white/60 animate-scroll" />
        </div>
      </div>
    </section>
  )
}
