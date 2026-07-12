"use client"

import { useState, useEffect } from "react"
import { getFeaturedProducts, getProducts, type Product } from "@/lib/products"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Package } from "lucide-react"
import Link from "next/link"

export function FeaturedProductsSection() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    async function load() {
      const featured = await getFeaturedProducts()
      if (featured.length > 0) {
        setProducts(featured.slice(0, 4))
      } else {
        const all = await getProducts()
        setProducts(all.slice(0, 4))
      }
    }
    load()
  }, [])

  if (products.length === 0) return null

  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-black mb-4">
            <span className="gradient-text">Kawailoa</span>{" "}
            <span className="text-[#334155]">Store</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Produtos disponiveis para envio imediato
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center">
          <Button
            asChild
            className="bg-linear-to-r from-[#F59E0B] to-[#D97706] text-white rounded-full h-12 px-8 text-base font-semibold"
          >
            <Link href="/pronta-entrega/produtos">
              Ver Todos os Produtos
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
