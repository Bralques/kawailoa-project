"use client"

import { useState, useEffect, useMemo, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { ProductFilters } from "@/components/product-filters"
import { getProducts, type Product } from "@/lib/products"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Package } from "lucide-react"

function ProdutosContent() {
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const brand = searchParams.get("marca")
    return brand ? [brand] : []
  })
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => {
    const category = searchParams.get("categoria")
    return category ? [category] : []
  })
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(() => {
    const subcategory = searchParams.get("subcategoria")
    return subcategory ? [subcategory] : []
  })
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [sortBy, setSortBy] = useState("newest")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    getProducts().then(setProducts)
    setMounted(true)
  }, [])

  const maxPrice = useMemo(() => {
    if (products.length === 0) return 1000
    return Math.ceil(Math.max(...products.map((p) => p.price)) / 10) * 10
  }, [products])

  useEffect(() => {
    if (mounted) {
      setPriceRange([0, maxPrice])
    }
  }, [maxPrice, mounted])

  const filteredProducts = useMemo(() => {
    let result = [...products]

    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand))
    }
    // A checked category matches all of its products; a checked subcategory
    // matches only that subcategory. Either one is enough.
    if (selectedCategories.length > 0 || selectedSubcategories.length > 0) {
      result = result.filter(
        (p) => selectedCategories.includes(p.category) || selectedSubcategories.includes(p.subcategory),
      )
    }
    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        result.sort((a, b) => b.price - a.price)
        break
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
      case "newest":
      default:
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
    }

    return result
  }, [products, selectedBrands, selectedCategories, selectedSubcategories, priceRange, sortBy])

  const clearFilters = () => {
    setSelectedBrands([])
    setSelectedCategories([])
    setSelectedSubcategories([])
    setPriceRange([0, maxPrice])
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 pt-24 pb-16">
        {/* Hero banner */}
        <div className="bg-gradient-to-r from-[#0F172A] via-[#24739A] to-[#0F172A] py-16 mb-8">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
              <span className="gradient-text">Kawailoa Store</span>
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Produtos disponiveis para envio imediato. Confira nosso estoque e faca seu pedido.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6">
          {/* Sort bar */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {filteredProducts.length} {filteredProducts.length === 1 ? "produto encontrado" : "produtos encontrados"}
            </p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Mais Recentes</SelectItem>
                <SelectItem value="price-asc">Menor Preco</SelectItem>
                <SelectItem value="price-desc">Maior Preco</SelectItem>
                <SelectItem value="name">Nome A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-8">
            <ProductFilters
              selectedBrands={selectedBrands}
              selectedCategories={selectedCategories}
              selectedSubcategories={selectedSubcategories}
              priceRange={priceRange}
              maxPrice={maxPrice}
              onBrandsChange={setSelectedBrands}
              onCategoriesChange={setSelectedCategories}
              onSubcategoriesChange={setSelectedSubcategories}
              onPriceRangeChange={setPriceRange}
              onClearFilters={clearFilters}
            />

            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-24">
                  <Package className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-muted-foreground mb-2">Nenhum produto encontrado</h3>
                  <p className="text-sm text-muted-foreground">Tente ajustar os filtros para ver mais resultados</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function ProdutosPage() {
  return (
    <Suspense fallback={null}>
      <ProdutosContent />
    </Suspense>
  )
}
