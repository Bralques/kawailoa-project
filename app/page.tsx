import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ShoppingBag, Handshake } from "lucide-react"

export default function ChoosePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#020617]">
      <header className="flex justify-center pt-10 pb-6 md:pt-14 md:pb-8 animate-fade-in">
        <Image
          src="/logo-white.png"
          alt="Kawailoa"
          width={160}
          height={58}
          className="h-12 w-auto object-contain md:h-14"
          priority
        />
      </header>

      <main className="flex-1 flex flex-col items-center px-4">
        <div className="text-center mb-10 md:mb-14 animate-fade-in">
          <h1 className="text-2xl md:text-4xl font-black text-white text-balance">
            Como você quer seguir?
          </h1>
          <p className="text-white/60 text-sm md:text-base mt-2 max-w-md mx-auto text-balance">
            Escolha entre comprar direto na nossa loja ou conhecer nossa representação comercial de marcas.
          </p>
        </div>

        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-5 md:gap-6 pb-16 md:pb-24">
          <Link
            href="/pronta-entrega"
            className="group relative overflow-hidden rounded-2xl min-h-[280px] md:min-h-[420px] flex flex-col justify-end p-8 md:p-10 border border-white/10 transition-transform duration-300 hover:-translate-y-1"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2070')",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />

            <div className="relative z-10">
              <div className="h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mb-4">
                <ShoppingBag className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Kawailoa Store</h2>
              <p className="text-white/75 text-sm md:text-base mb-5 max-w-sm">
                Compre produtos originais das marcas com pronta entrega, direto para você.
              </p>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                Ir para a loja
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>

          <Link
            href="/representacao"
            className="group relative overflow-hidden rounded-2xl min-h-[280px] md:min-h-[420px] flex flex-col justify-end p-8 md:p-10 border border-white/10 transition-transform duration-300 hover:-translate-y-1"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2070')",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />

            <div className="relative z-10">
              <div className="h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mb-4">
                <Handshake className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Kawailoa Representação</h2>
              <p className="text-white/75 text-sm md:text-base mb-5 max-w-sm">
                Conheça as marcas que representamos, catálogos e seja nosso parceiro revendedor.
              </p>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                Conhecer a representação
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </div>
      </main>

      <footer className="text-center pb-8 text-white/30 text-xs">
        &copy; {new Date().getFullYear()} KAWAILOA. Todos os direitos reservados.
      </footer>
    </div>
  )
}
