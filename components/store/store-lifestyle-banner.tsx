import { Button } from "@/components/ui/button"
import Link from "next/link"

export function StoreLifestyleBanner() {
  return (
    <section className="relative overflow-hidden min-h-[60vh] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1509914398892-963f53e6e2f1?q=80&w=2070')",
        }}
      />
      <div className="absolute inset-0 bg-black/45" />

      <div className="relative z-10 text-center px-4">
        <h2 className="hero-title text-white mb-6" style={{ fontSize: "clamp(32px, 7vw, 72px)" }}>
          VIVA O SURF
        </h2>
        <Button
          asChild
          size="lg"
          className="bg-white text-[#0F172A] hover:bg-white/90 font-semibold rounded-full px-8"
        >
          <Link href="/pronta-entrega/produtos">Explorar Produtos</Link>
        </Button>
      </div>
    </section>
  )
}
