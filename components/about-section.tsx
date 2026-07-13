export function AboutSection() {
  return (
    <section id="sobre" className="py-16 md:py-24 bg-background">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold text-balance mb-6">
              SOBRE A{" "}
              <span className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 bg-clip-text text-transparent">
                KAWAILOA
              </span>
            </h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed text-lg">
              <p>
                Com experiência de 30 anos de mercado, a Kawailoa é uma empresa familiar que preza pelo bom
                atendimento, transparência e compromisso de fazer a ponte entre fábrica e cliente para uma parceria
                de sucesso para todos os lados. Durante estes anos nos especializamos em levar para o mercado do
                interior de São Paulo as melhores marcas esportivas e casuais, em mercados como surfwear,
                streetwear, moda casual, water esportes, entre outros.
              </p>
              <p className="font-semibold text-foreground">Seja você também nosso parceiro.</p>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="/WhatsApp%20Image%202026-07-12%20at%2020.50.53.jpeg"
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
