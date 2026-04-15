import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { CartProvider } from "@/components/cart-provider"
import { FloatingCartRoot } from "@/components/floating-cart-root"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "KAWAILOA - Representação de Marcas de Surf e Streetwear",
  description: "Representação oficial de Volcom, Hang Loose, Hurley, Rusty, Vissla e Okdok",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        <CartProvider>
          {children}
          <FloatingCartRoot />
        </CartProvider>
        <Analytics />
      </body>
    </html>
  )
}
