import Link from "next/link"

const CATEGORY_TILES = [
  { name: "Camisetas", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800" },
  { name: "Bermudas", image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800" },
  { name: "Bones", image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?q=80&w=800" },
  { name: "Calcados", image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800" },
  { name: "Acessorios", image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800" },
  { name: "Moda Feminina", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800" },
  { name: "Juvenil", image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=80&w=800" },
  { name: "Moletom", image: "https://images.unsplash.com/photo-1516826957135-700dedea698c?q=80&w=800" },
  { name: "Manga Longa", image: "https://images.unsplash.com/photo-1614975059251-992f11792b9f?q=80&w=800" },
  { name: "Infantil", image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?q=80&w=800" },
]

export function StoreCategories() {
  return (
    <section id="categorias" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl font-bold text-[#0F172A]">Categorias Populares</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10">
          {CATEGORY_TILES.map((item) => (
            <Link
              key={item.name}
              href={`/pronta-entrega/produtos?categoria=${encodeURIComponent(item.name)}`}
              className="group block"
            >
              <div className="relative overflow-hidden rounded-xl aspect-3/4 shadow-sm group-hover:shadow-lg transition-shadow duration-300">
                <img
                  src={item.image}
                  alt={item.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <span className="mt-3 block text-center text-xs md:text-sm font-bold uppercase tracking-wide text-[#0F172A] group-hover:text-amber-600 transition-colors">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
