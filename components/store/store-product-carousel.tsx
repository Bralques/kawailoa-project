"use client"

import { useRef } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"
import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/products"

interface StoreProductCarouselProps {
  eyebrow: string
  title: string
  products: Product[]
  viewAllHref: string
}

export function StoreProductCarousel({ eyebrow, title, products, viewAllHref }: StoreProductCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: 1 | -1) => {
    scrollerRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" })
  }

  if (products.length === 0) return null

  return (
    <section className="py-14 md:py-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between mb-6 md:mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold mb-2">{eyebrow}</p>
            <h2 className="text-2xl md:text-3xl font-bold text-[#0F172A]">{title}</h2>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href={viewAllHref}
              className="text-sm font-semibold text-[#0F172A] hover:text-amber-600 transition-colors mr-2"
            >
              Ver Tudo
            </Link>
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Anterior"
              className="h-9 w-9 rounded-full border border-border/60 flex items-center justify-center hover:border-amber-400 hover:text-amber-600 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Proximo"
              className="h-9 w-9 rounded-full border border-border/60 flex items-center justify-center hover:border-amber-400 hover:text-amber-600 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div ref={scrollerRef} className="flex gap-4 md:gap-6 overflow-x-auto pb-2 snap-x snap-mandatory">
          {products.map((product) => (
            <div key={product.id} className="min-w-[220px] sm:min-w-[240px] w-[240px] shrink-0 snap-start">
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="sm:hidden mt-6 text-center">
          <Link href={viewAllHref} className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            Ver Tudo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
