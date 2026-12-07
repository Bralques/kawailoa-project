"use client"

import Image from "next/image"
import Link from "next/link"
import { formatPrice, type Product } from "@/lib/products"
import { Badge } from "@/components/ui/badge"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const totalStock = product.variations.reduce((sum, v) => sum + v.stock, 0)
  const mainImage = product.images[0] || "/placeholder.svg"

  return (
    <Link href={`/pronta-entrega/${product.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            crossOrigin="anonymous"
          />
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            <Badge className="bg-[#0F172A]/80 text-white backdrop-blur-sm border-0 text-xs font-medium">
              {product.brand}
            </Badge>
            {product.featured && (
              <Badge className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white border-0 text-xs font-medium">
                Destaque
              </Badge>
            )}
          </div>
          {totalStock <= 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-bold text-lg">Esgotado</span>
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{product.subcategory || product.category}</p>
          <h3 className="font-semibold text-foreground text-sm leading-tight mb-2 line-clamp-2 group-hover:text-[#F59E0B] transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-[#0F172A]">{formatPrice(product.price)}</span>
            {totalStock > 0 && totalStock <= 5 && (
              <span className="text-xs text-orange-500 font-medium">Ultimas {totalStock} un.</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
