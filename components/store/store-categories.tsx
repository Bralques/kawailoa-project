import Link from "next/link"

const CATEGORY_TILES = [
  { name: "Camisetas", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800" },
  { name: "Bermudas", image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800" },
  { name: "Bones", image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?q=80&w=800" },
  { name: "Calcados", image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800" },
  { name: "Acessorios", image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800" },
  { name: "Moda Feminina", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800" },
  { name: "Juvenil", image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?q=80&w=800" },
  { name: "Infantil", image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?q=80&w=800" },
]

export function StoreCategories() {
  return (
    <section id="categorias" className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold mb-3">
            Compre por Categoria
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A]">Encontre o que voce procura</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {CATEGORY_TILES.map((item) => (
            <Link
              key={item.name}
              href={`/pronta-entrega/produtos?categoria=${encodeURIComponent(item.name)}`}
              className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer shadow-sm hover:shadow-xl transition-shadow duration-300"
            >
              <img
                src={item.image}
                alt={item.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <span className="text-white font-bold text-base md:text-lg leading-tight drop-shadow">
                  {item.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
