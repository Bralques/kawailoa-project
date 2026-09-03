import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ShoppingBag, Handshake } from "lucide-react"

const BRAND_LOGOS = [
  { src: "/logos/hurley-white.png", alt: "Hurley", small: true },
  { src: "/logos/volcom-white.png", alt: "Volcom", big: true },
  { src: "/logos/hangloose-white.png", alt: "Hang Loose" },
  { src: "/logos/rusty-white.png", alt: "Rusty" },
  { src: "/logos/vissla-white.png", alt: "Vissla" },
  { src: "/logos/okdok-white.png", alt: "Okdok", big: true },
  { src: "/logos/farmrio-white.png", alt: "Farm Rio ETC", big: true },
]

export default function ChoosePage() {
  return (
    <div className="relative min-h-screen flex flex-col md:flex-row bg-[#020617]">
      <Link
        href="/pronta-entrega"
        className="group relative flex-1 min-h-[50vh] md:min-h-screen overflow-hidden flex items-center justify-center"
      >
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1520045892732-304bc3ac5d8e?q=80&w=2070')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/50 transition-colors duration-500 group-hover:from-black/90" />

        <div className="relative z-10 text-center px-6 max-w-sm animate-fade-in">
          <div className="h-14 w-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mb-5 mx-auto">
            <ShoppingBag className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Kawailoa Store</h2>
          <p className="text-white/75 text-sm md:text-base mb-6 text-balance">
            Compre produtos originais das marcas com pronta entrega, direto para você.
          </p>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-white border-b border-white/40 pb-1 group-hover:border-white transition-colors">
            Ir para a loja
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>

      <Link
        href="/representacao"
        className="group relative flex-1 min-h-[50vh] md:min-h-screen overflow-hidden flex items-center justify-center"
      >
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=80&w=2070')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/50 transition-colors duration-500 group-hover:from-black/90" />

        <div className="relative z-10 text-center px-6 max-w-sm animate-fade-in">
          <div className="h-14 w-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mb-5 mx-auto">
            <Handshake className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Kawailoa Representação</h2>
          <p className="text-white/75 text-sm md:text-base mb-6 text-balance">
            Conheça as marcas que representamos, catálogos e seja nosso parceiro revendedor.
          </p>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-white border-b border-white/40 pb-1 group-hover:border-white transition-colors">
            Conhecer a representação
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>

        {/* Represented brands, anchored to the bottom of this panel */}
        <div className="absolute inset-x-0 bottom-6 md:bottom-12 z-10 px-6">
          <p className="text-center text-white/40 text-[10px] md:text-xs tracking-widest uppercase mb-3 md:mb-4">
            Marcas que representamos
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 md:gap-x-10">
            {BRAND_LOGOS.map((logo) => (
              <Image
                key={logo.alt}
                src={logo.src}
                alt={logo.alt}
                width={120}
                height={28}
                className={`${logo.big ? "h-9 md:h-11" : logo.small ? "h-6 md:h-7" : "h-7 md:h-9"} w-auto object-contain opacity-80 group-hover:opacity-100 transition-opacity`}
              />
            ))}
          </div>
        </div>
      </Link>

      {/* Logo + tagline overlaid across both blocks */}
      <div className="pointer-events-none absolute inset-x-0 top-6 md:top-10 z-20 flex flex-col items-center gap-2">
        <Image
          src="/logo-white.png"
          alt="Kawailoa"
          width={160}
          height={58}
          className="h-11 w-auto object-contain md:h-14 drop-shadow-lg"
          priority
        />
        <p className="hidden sm:block text-white/70 text-xs md:text-sm tracking-wide">
          Como você quer seguir?
        </p>
      </div>

      {/* Center divider */}
      <div className="hidden md:block absolute top-0 bottom-0 left-1/2 w-px bg-white/15 z-10" />
    </div>
  )
}
