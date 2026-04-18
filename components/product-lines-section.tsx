const PRODUCT_LINES = [
  {
    name: "Jaquetas",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600",
  },
  {
    name: "Calças",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=600",
  },
  {
    name: "Camisetas",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=600",
  },
  {
    name: "Moletons",
    image: "https://images.unsplash.com/photo-1556821840-3a63f15732ce?q=80&w=600",
  },
  {
    name: "Meias",
    image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?q=80&w=600",
  },
  {
    name: "Bonés",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=600",
  },
  {
    name: "Bolsas",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=600",
  },
  {
    name: "Garrafinhas",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600",
  },
]

export function ProductLinesSection() {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container px-4 md:px-6">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold mb-3">
            Portfólio Completo
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-4">
            Nossa Linha de Produtos
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Representamos marcas que cobrem todas as categorias de moda e acessórios,
            do vestuário aos complementos do dia a dia.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {PRODUCT_LINES.map((item) => (
            <div
              key={item.name}
              className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer shadow-sm hover:shadow-lg transition-shadow duration-300"
            >
              <img
                src={item.image}
                alt={item.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between">
                <span className="text-white font-semibold text-base leading-tight">
                  {item.name}
                </span>
                <span className="h-7 w-7 rounded-full bg-amber-400 flex items-center justify-center flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6h8M6 2l4 4-4 4" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
