"use client"

import { useState, useEffect } from "react"
import { getProducts, type Product } from "@/lib/products"
import { StoreProductCarousel } from "@/components/store/store-product-carousel"

export function StoreNewArrivals() {
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    getProducts().then((all) => setProducts(all.slice(0, 10)))
  }, [])

  return (
    <StoreProductCarousel
      eyebrow="Acabou de Chegar"
      title="Novidades"
      products={products}
      viewAllHref="/pronta-entrega/produtos"
    />
  )
}
