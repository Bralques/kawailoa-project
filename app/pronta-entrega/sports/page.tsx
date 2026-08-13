"use client"

import { useState, useEffect, useMemo } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getProducts, SPORTS_BRANDS, CATEGORIES, type Product } from "@/lib/products"
import { Trophy } from "lucide-react"

export default function KawaiSportsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedClub, setSelectedClub] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  useEffect(() => {
    getProducts().then(setProducts)
  }, [])

  const sportsProducts = useMemo(
    () => products.filter((p) => (SPORTS_BRANDS as readonly string[]).includes(p.brand)),
    [products]
  )

  const filteredProducts = useMemo(() => {
    return sportsProducts.filter((p) => {
      const matchClub = selectedClub === "all" || p.brand === selectedClub
      const matchCategory = selectedCategory === "all" || p.category === selectedCategory
      return matchClub && matchCategory
    })
  }, [sportsProducts, selectedClub, selectedCategory])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden min-h-[55vh] flex items-center justify-center pt-24 pb-16">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?q=80&w=2070')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/85" />

          <div className="relative z-10 text-center px-4">
            <div className="h-14 w-14 rounded-full bg-amber-400/10 flex items-center justify-center mx-auto mb-5">
              <Trophy className="h-7 w-7 text-amber-400" />
            </div>
            <p className="text-white/70 text-xs md:text-sm uppercase tracking-[0.25em] font-medium mb-3">
              Kawailoa Store
            </p>
            <h1 className="hero-title text-white mb-4 leading-none" style={{ fontSize: "clamp(36px, 8vw, 88px)" }}>
              KAWAI SPORTS
            </h1>
            <p className="text-sm md:text-lg text-white/80 max-w-xl mx-auto">
              Produtos oficiais dos maiores clubes do país.
            </p>
          </div>
        </section>

        {/* Club tiles */}
        <section className="py-12 md:py-16 bg-white border-b border-border/60">
          <div className="max-w-5xl mx-auto px-4 md:px-6 grid sm:grid-cols-3 gap-4">
            {SPORTS_BRANDS.map((clube) => (
              <button
                key={clube}
                onClick={() => setSelectedClub(selectedClub === clube ? "all" : clube)}
                className={`rounded-2xl border p-6 text-center transition-colors ${
                  selectedClub === clube
                    ? "border-[#0F172A] bg-[#0F172A] text-white"
                    : "border-border/60 bg-white text-[#0F172A] hover:border-[#0F172A]/40"
                }`}
              >
                <span className="text-lg md:text-xl font-black tracking-tight">{clube}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Product grid */}
        <section className="py-10 md:py-16">
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <p className="text-sm text-muted-foreground">
                {filteredProducts.length} {filteredProducts.length === 1 ? "produto encontrado" : "produtos encontrados"}
              </p>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Categorias</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-24">
                <Trophy className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                  {sportsProducts.length === 0 ? "Novidades a caminho" : "Nenhum produto encontrado"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {sportsProducts.length === 0
                    ? "Os produtos da linha Kawai Sports serão adicionados em breve."
                    : "Tente ajustar os filtros para ver mais resultados."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
