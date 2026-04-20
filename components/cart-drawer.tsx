"use client"

import { useState, useEffect } from "react"
import { useCart } from "@/components/cart-provider"
import { formatPrice } from "@/lib/products"
import { Button } from "@/components/ui/button"
import { X, Minus, Plus, ShoppingCart, Trash2, MessageCircle, CreditCard } from "lucide-react"
import Image from "next/image"
import { createPortal } from "react-dom"

function CartDrawerContent({ onClose }: { onClose: () => void }) {
  const cart = useCart()
  const cartProducts = cart.getCartProducts()
  const itemCount = cart.getItemCount()
  const total = cart.getTotal()

  // Lock body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [])

  const handleWhatsApp = () => {
    const message = cart.generateWhatsAppMessage()
    window.open(`https://wa.me/5519981005912?text=${message}`, "_blank")
  }

  const content = (
    <div className="fixed inset-0 z-9999">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-5 w-5 text-[#0F172A]" />
            <h2 className="text-lg font-bold text-[#0F172A]">Carrinho</h2>
            {itemCount > 0 && (
              <span className="text-xs bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-full">
                {itemCount} {itemCount === 1 ? "item" : "itens"}
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6">
          {cartProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="h-16 w-16 text-muted-foreground/20 mb-4" />
              <h3 className="font-semibold text-muted-foreground mb-1">Carrinho vazio</h3>
              <p className="text-sm text-muted-foreground/70">Adicione produtos para começar</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartProducts.map((item) => (
                <div
                  key={`${item.product.id}-${item.variationId}`}
                  className="flex gap-4 p-3 rounded-xl border border-border/50 bg-muted/20"
                >
                  {item.product.images[0] && (
                    <div className="relative h-20 w-20 rounded-lg overflow-hidden shrink-0 bg-muted">
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        crossOrigin="anonymous"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm text-[#0F172A] truncate">{item.product.name}</h4>
                    <p className="text-xs text-muted-foreground mb-1">
                      {item.product.brand}
                      {item.variation && ` | ${item.variation.size} | ${item.variation.color}`}
                    </p>
                    <p className="text-sm font-bold text-[#0F172A]">{formatPrice(item.product.price)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => cart.updateQuantity(item.product.id, item.variationId, item.quantity - 1)}
                          className="h-7 w-7 rounded-md border flex items-center justify-center hover:bg-muted text-xs"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() => cart.updateQuantity(item.product.id, item.variationId, item.quantity + 1)}
                          className="h-7 w-7 rounded-md border flex items-center justify-center hover:bg-muted text-xs"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => cart.removeItem(item.product.id, item.variationId)}
                        className="text-destructive hover:text-destructive/80"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cartProducts.length > 0 && (
          <div className="border-t p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-xl font-black text-[#0F172A]">{formatPrice(total)}</span>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleWhatsApp}
                className="h-12 text-sm font-bold rounded-xl bg-green-600 hover:bg-green-700 text-white"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Finalizar via WhatsApp
              </Button>
              <Button
                disabled
                className="h-12 text-sm font-bold rounded-xl bg-blue-100 text-blue-400 opacity-60 cursor-not-allowed"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Pagamento Online (em breve)
              </Button>
              <button
                onClick={() => { cart.clearCart(); onClose() }}
                className="text-xs text-muted-foreground hover:text-destructive transition-colors text-center mt-1"
              >
                Limpar Carrinho
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return createPortal(content, document.body)
}

export function CartDrawer() {
  const [open, setOpen] = useState(false)
  const cart = useCart()
  const itemCount = cart.getItemCount()

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative hover:text-blue-500 transition-colors"
        aria-label="Abrir carrinho"
      >
        <ShoppingCart className="h-5 w-5" />
        {itemCount > 0 && (
          <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </button>

      {open && <CartDrawerContent onClose={() => setOpen(false)} />}
    </>
  )
}

export function FloatingCartButton() {
  const [open, setOpen] = useState(false)
  const cart = useCart()
  const itemCount = cart.getItemCount()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="md:hidden fixed bottom-4 right-4 z-40 h-14 w-14 rounded-full bg-linear-to-br from-blue-500 to-blue-700 text-white shadow-lg flex items-center justify-center hover:brightness-110 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
        aria-label="Abrir carrinho"
      >
        <ShoppingCart className="h-6 w-6" />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-white text-blue-600 text-[10px] font-bold flex items-center justify-center shadow">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </button>

      {open && <CartDrawerContent onClose={() => setOpen(false)} />}
    </>
  )
}
