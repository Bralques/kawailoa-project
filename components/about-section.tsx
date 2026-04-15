export function AboutSection() {
  return (
    <section id="sobre" className="py-16 md:py-24 bg-background">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold text-balance mb-6">
              SOBRE A{" "}
              <span className="bg-gradient-to-r from-[#22D3EE] via-[#60A5FA] to-[#FB923C] bg-clip-text text-transparent">
                KAWAILOA
              </span>
            </h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed text-lg">
              <p>
                Somos uma empresa de representação comercial especializada em marcas de surf e streetwear que
                representam estilo de vida, autenticidade e paixão pelo oceano.
              </p>
              <p>
                Com anos de experiência no mercado, conectamos as marcas mais icônicas do segmento com varejistas e
                distribuidores em todo o Brasil.
              </p>
              <p>
                Nossa missão é levar o melhor do surf e streetwear para cada canto do país, mantendo a essência e
                autenticidade de cada marca que representamos.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="/images/design-mode/Overlay%2BShadow.png"
                alt="Loja Kawailoa"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
