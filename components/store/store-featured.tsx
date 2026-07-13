"use client"

import { useState, useEffect } from "react"
import { getFeaturedProducts, getProducts, type Product } from "@/lib/products"
import { StoreProductCarousel } from "@/components/store/store-product-carousel"

export function StoreFeatured() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    async function load() {
      const featured = await getFeaturedProducts()
      if (featured.length > 0) {
        setProducts(featured.slice(0, 10))
      } else {
        const all = await getProducts()
        setProducts(all.slice(0, 10))
      }
    }
    load()
  }, [])

  return (
    <StoreProductCarousel
      eyebrow="Selecao da Casa"
      title="Produtos em Destaque"
      products={products}
      viewAllHref="/pronta-entrega/produtos"
    />
  )
}
