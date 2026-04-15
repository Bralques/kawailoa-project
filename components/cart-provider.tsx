"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { getProductById, formatPrice, type Product } from "@/lib/products"

export interface CartItem {
  productId: string
  variationId: string
  quantity: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (productId: string, variationId: string, quantity?: number) => void
  removeItem: (productId: string, variationId: string) => void
  updateQuantity: (productId: string, variationId: string, quantity: number) => void
  clearCart: () => void
  getItemCount: () => number
  getTotal: () => number
  getCartProducts: () => { product: Product; variationId: string; variation: { size: string; color: string; stock: number } | undefined; quantity: number }[]
  generateWhatsAppMessage: () => string
}

const CartContext = createContext<CartContextType | null>(null)

const CART_KEY = "kawailoa_cart"

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [mounted, setMounted] = useState(false)
  const [productCache, setProductCache] = useState<Map<string, Product>>(new Map())

  useEffect(() => {
    const stored = localStorage.getItem(CART_KEY)
    if (stored) {
      setItems(JSON.parse(stored))
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
    }
  }, [items, mounted])

  // Keep product cache up-to-date whenever items change
  useEffect(() => {
    async function loadMissing() {
      const missing = items.filter((i) => !productCache.has(i.productId))
      if (missing.length === 0) return
      const results = await Promise.all(missing.map((i) => getProductById(i.productId)))
      setProductCache((prev) => {
        const next = new Map(prev)
        results.forEach((p) => { if (p) next.set(p.id, p) })
        return next
      })
    }
    loadMissing()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items])

  const addItem = useCallback((productId: string, variationId: string, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId && item.variationId === variationId)
      if (existing) {
        return prev.map((item) =>
          item.productId === productId && item.variationId === variationId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [...prev, { productId, variationId, quantity }]
    })
  }, [])

  const removeItem = useCallback((productId: string, variationId: string) => {
    setItems((prev) => prev.filter((item) => !(item.productId === productId && item.variationId === variationId)))
  }, [])

  const updateQuantity = useCallback((productId: string, variationId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, variationId)
      return
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variationId === variationId ? { ...item, quantity } : item
      )
    )
  }, [removeItem])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const getItemCount = useCallback(() => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }, [items])

  const getCartProducts = useCallback(() => {
    return items
      .map((item) => {
        const product = productCache.get(item.productId)
        if (!product) return null
        const variation = product.variations.find((v) => v.id === item.variationId)
        return { product, variationId: item.variationId, variation, quantity: item.quantity }
      })
      .filter(Boolean) as { product: Product; variationId: string; variation: { size: string; color: string; stock: number } | undefined; quantity: number }[]
  }, [items, productCache])

  const getTotal = useCallback(() => {
    return getCartProducts().reduce((total, item) => total + item.product.price * item.quantity, 0)
  }, [getCartProducts])

  const generateWhatsAppMessage = useCallback(() => {
    const cartProducts = getCartProducts()
    if (cartProducts.length === 0) return ""

    let message = "Ola! Gostaria de fazer o seguinte pedido:\n\n"
    cartProducts.forEach((item, index) => {
      const variationInfo = item.variation ? ` - Tam: ${item.variation.size}, Cor: ${item.variation.color}` : ""
      message += `${index + 1}. ${item.product.name} (${item.product.brand})${variationInfo}\n`
      message += `   Qtd: ${item.quantity} x ${formatPrice(item.product.price)} = ${formatPrice(item.product.price * item.quantity)}\n\n`
    })
    message += `Total: ${formatPrice(getTotal())}\n\nAguardo confirmacao!`
    return encodeURIComponent(message)
  }, [getCartProducts, getTotal])

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getItemCount,
        getTotal,
        getCartProducts,
        generateWhatsAppMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
