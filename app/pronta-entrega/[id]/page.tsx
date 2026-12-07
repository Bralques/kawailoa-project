"use client"

import { use, useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/components/cart-provider"
import { ProductCard } from "@/components/product-card"
import {
  getProductById,
  getProductsByBrand,
  getProductsByCategory,
  formatPrice,
  type Product,
  type ProductVariation,
} from "@/lib/products"
import { ShoppingCart, MessageCircle, ChevronLeft, Minus, Plus, Check } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const productId = resolvedParams.id

  const [product, setProduct] = useState<Product | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)
  const [recommended, setRecommended] = useState<Product[]>([])
  const cart = useCart()

  useEffect(() => {
    async function load() {
      const p = await getProductById(productId)
      setProduct(p)
      if (p && p.variations.length > 0) {
        const inStock = p.variations.find((v) => v.stock > 0)
        setSelectedVariation(inStock || p.variations[0])
      }
    }
    load()
  }, [productId])

  useEffect(() => {
    if (!product) return
    async function loadRecommended() {
      const [sameBrand, sameCategory] = await Promise.all([
        getProductsByBrand(product!.brand),
        getProductsByCategory(product!.category),
      ])
      const filtered = sameBrand.filter((p) => p.id !== product!.id)
      const extra = sameCategory.filter(
        (p) => p.id !== product!.id && !filtered.some((b) => b.id === p.id),
      )
      setRecommended([...filtered, ...extra].slice(0, 8))
    }
    loadRecommended()
  }, [product])

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-muted-foreground mb-2">Produto nao encontrado</h1>
            <Button variant="outline" asChild>
              <Link href="/pronta-entrega/produtos"><ChevronLeft className="h-4 w-4 mr-1" /> Voltar</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const handleAddToCart = () => {
    if (!selectedVariation) return
    cart.addItem(product.id, selectedVariation.id, quantity)
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const handleWhatsApp = () => {
    const variationInfo = selectedVariation ? `Tam: ${selectedVariation.size}, Cor: ${selectedVariation.color}` : ""
    const message = encodeURIComponent(
      `Ola! Tenho interesse no produto:\n\n${product.name} (${product.brand})\n${variationInfo}\nQtd: ${quantity}\nPreco: ${formatPrice(product.price * quantity)}\n\nGostaria de mais informacoes!`
    )
    window.open(`https://wa.me/5519981005912?text=${message}`, "_blank")
  }

  const uniqueSizes = [...new Set(product.variations.map((v) => v.size))]
  const uniqueColors = [...new Set(product.variations.map((v) => v.color))]

  const selectVariation = (size: string, color: string) => {
    const v = product.variations.find((v) => v.size === size && v.color === color)
    if (v) setSelectedVariation(v)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/pronta-entrega/produtos" className="hover:text-foreground transition-colors">
              Pronta Entrega
            </Link>
            <span>/</span>
            <span className="text-foreground">{product.name}</span>
          </div>

          {/* Main product content */}
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
                {product.images[selectedImage] ? (
                  <Image
                    src={product.images[selectedImage]}
                    alt={product.name}
                    fill
                    className="object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    Sem imagem
                  </div>
                )}
              </div>
              {product.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`relative h-20 w-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                        selectedImage === i
                          ? "border-[#22D3EE] shadow-md"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} ${i + 1}`}
                        fill
                        className="object-cover"
                        crossOrigin="anonymous"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <Badge className="bg-[#0F172A]/80 text-white border-0 mb-3">
                  {product.brand}
                </Badge>
                <h1 className="text-3xl font-black text-[#0F172A] mb-2">{product.name}</h1>
                <p className="text-sm text-muted-foreground uppercase tracking-wider">
                  {product.category}{product.subcategory && ` · ${product.subcategory}`}
                </p>
              </div>

              <div className="text-3xl font-black text-[#0F172A]">
                {formatPrice(product.price)}
              </div>

              {product.description && (
                <p className="text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Size selection */}
              {uniqueSizes.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm text-[#0F172A] mb-3">Tamanho</h3>
                  <div className="flex flex-wrap gap-2">
                    {uniqueSizes.map((size) => {
                      const isSelected = selectedVariation?.size === size
                      const hasStock = product.variations.some(
                        (v) => v.size === size && v.stock > 0,
                      )
                      return (
                        <button
                          key={size}
                          onClick={() => {
                            const color = selectedVariation?.color || uniqueColors[0]
                            selectVariation(size, color)
                          }}
                          disabled={!hasStock}
                          className={`h-10 min-w-[44px] px-4 rounded-lg border text-sm font-medium transition-all ${
                            isSelected
                              ? "bg-[#0F172A] text-white border-[#0F172A]"
                              : hasStock
                              ? "bg-white text-foreground border-border hover:border-[#22D3EE]"
                              : "bg-muted text-muted-foreground border-border opacity-40 cursor-not-allowed line-through"
                          }`}
                        >
                          {size}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Color selection */}
              {uniqueColors.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm text-[#0F172A] mb-3">
                    Cor{" "}
                    {selectedVariation?.color && (
                      <span className="font-normal text-muted-foreground">
                        - {selectedVariation.color}
                      </span>
                    )}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {uniqueColors.map((color) => {
                      const isSelected = selectedVariation?.color === color
                      const hasStock = product.variations.some(
                        (v) => v.color === color && v.stock > 0,
                      )
                      return (
                        <button
                          key={color}
                          onClick={() => {
                            const size = selectedVariation?.size || uniqueSizes[0]
                            selectVariation(size, color)
                          }}
                          disabled={!hasStock}
                          className={`h-10 px-4 rounded-lg border text-sm font-medium transition-all ${
                            isSelected
                              ? "bg-[#0F172A] text-white border-[#0F172A]"
                              : hasStock
                              ? "bg-white text-foreground border-border hover:border-[#22D3EE]"
                              : "bg-muted text-muted-foreground border-border opacity-40 cursor-not-allowed line-through"
                          }`}
                        >
                          {color}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Stock info */}
              {selectedVariation && (
                <p className="text-sm">
                  {selectedVariation.stock > 0 ? (
                    <span className="text-green-600 font-medium">
                      {selectedVariation.stock} em estoque
                    </span>
                  ) : (
                    <span className="text-destructive font-medium">Esgotado</span>
                  )}
                </p>
              )}

              {/* Quantity */}
              <div>
                <h3 className="font-semibold text-sm text-[#0F172A] mb-3">Quantidade</h3>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-lg font-bold w-8 text-center">{quantity}</span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(selectedVariation?.stock || 1, quantity + 1))
                    }
                    className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3 pt-2">
                <Button
                  onClick={handleAddToCart}
                  disabled={!selectedVariation || selectedVariation.stock <= 0}
                  className={`h-14 text-base font-bold rounded-xl transition-all ${
                    addedToCart
                      ? "bg-green-600 hover:bg-green-600"
                      : "bg-gradient-to-r from-[#22D3EE] to-[#60A5FA] hover:opacity-90"
                  } text-white`}
                >
                  {addedToCart ? (
                    <>
                      <Check className="h-5 w-5 mr-2" /> Adicionado ao Carrinho
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-5 w-5 mr-2" /> Adicionar ao Carrinho -{" "}
                      {formatPrice(product.price * quantity)}
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleWhatsApp}
                  variant="outline"
                  className="h-14 text-base font-bold rounded-xl border-green-600 text-green-600 hover:bg-green-50"
                >
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Comprar via WhatsApp
                </Button>
              </div>
            </div>
          </div>

          {/* Recommended products */}
          {recommended.length > 0 && (
            <section className="border-t border-border/60 pt-10">
              <div className="flex items-center justify-between gap-2 mb-6">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-[#0F172A]">
                    Você também pode gostar
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Produtos relacionados da {product.brand} e categorias similares.
                  </p>
                </div>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="hidden sm:inline-flex rounded-full"
                >
                  <Link href="/pronta-entrega/produtos">Ver todos na Kawailoa Store</Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {recommended.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
