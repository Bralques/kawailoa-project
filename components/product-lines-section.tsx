const PRODUCT_LINES = [
  {
    name: "Confecção",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800",
  },
  {
    name: "Acessórios",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800",
  },
  {
    name: "Óculos",
    image: "https://images.unsplash.com/photo-1577803645773-f96470509666?q=80&w=800",
  },
  {
    name: "Calçados",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
  },
]

export function ProductLinesSection() {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10 md:mb-14">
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
          {PRODUCT_LINES.map((item) => (
            <div
              key={item.name}
              className="group relative overflow-hidden rounded-2xl aspect-4/3 cursor-pointer shadow-sm hover:shadow-xl transition-shadow duration-300"
            >
              <img
                src={item.image}
                alt={item.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between">
                <span className="text-white font-bold text-xl leading-tight drop-shadow">
                  {item.name}
                </span>
                <span className="h-8 w-8 rounded-full bg-amber-400 flex items-center justify-center flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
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
