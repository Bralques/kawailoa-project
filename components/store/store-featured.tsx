"use client"

import { useState, useEffect } from "react"
import { getFeaturedProducts, getProducts, type Product } from "@/lib/products"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

export function StoreFeatured() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    async function load() {
      const featured = await getFeaturedProducts()
      if (featured.length > 0) {
        setProducts(featured.slice(0, 8))
      } else {
        const all = await getProducts()
        setProducts(all.slice(0, 8))
      }
    }
    load()
  }, [])

  if (products.length === 0) return null

  return (
    <section className="py-16 md:py-24 bg-[#F8F9FA]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold mb-3">
            Selecao da Casa
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A]">Produtos em Destaque</h2>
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
