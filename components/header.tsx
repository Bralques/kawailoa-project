"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"
import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { CartDrawer } from "@/components/cart-drawer"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const pathname = usePathname()
  const hasDarkHero = pathname === "/representacao" || pathname === "/pronta-entrega" || pathname === "/pronta-entrega/sports"
  const onHero = hasDarkHero && !isScrolled

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const headerBackground = onHero
    ? "bg-gradient-to-b from-[#020617]/80 via-[#020617]/40 to-transparent"
    : "bg-white/95 backdrop-blur-md shadow-sm"

  const linkBase =
    "text-sm font-medium transition-colors"
  const linkColor = onHero
    ? "text-white/90 hover:text-white"
    : "text-muted-foreground hover:text-primary"

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        onHero ? "border-none" : "border-b border-border/60"
      } ${headerBackground}`}
    >
      <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center">
          <Image
            src={onHero ? "/logo-white.png" : "/logo-dark.png"}
            alt="Kawailoa Representações"
            width={120}
            height={44}
            className="h-10 w-auto object-contain"
            priority
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/representacao" className={`${linkBase} ${linkColor}`}>
            Home
          </Link>
          <Link
            href="/representacao#seja-revendedor"
            className={`${linkBase} ${linkColor}`}
          >
            Seja Revendedor
          </Link>
          <Link href="/representacao#sobre" className={`${linkBase} ${linkColor}`}>
            Sobre
          </Link>
          <Link href="/representacao#contato" className={`${linkBase} ${linkColor}`}>
            Contato
          </Link>
          <Link
            href="/pronta-entrega"
            className={`${linkBase} ${linkColor}`}
          >
            Loja
          </Link>
          <Button
            asChild
            className="bg-primary hover:bg-primary/90 text-white rounded-full"
          >
            <Link href="/login">Área do Cliente</Link>
          </Button>
          <div className={onHero ? "text-white" : "text-[#0F172A]"}>
            <CartDrawer />
          </div>
        </nav>

        <button
          className={`md:hidden ${onHero ? "text-white" : "text-[#0F172A]"}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border/60 bg-white/95 backdrop-blur-md">
          <nav className="px-4 md:px-6 flex flex-col gap-4 py-4">
            <Link
              href="/representacao"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/representacao#seja-revendedor"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Seja Revendedor
            </Link>
            <Link
              href="/representacao#sobre"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sobre
            </Link>
            <Link
              href="/representacao#contato"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contato
            </Link>
            <Link
              href="/pronta-entrega"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Loja
            </Link>
            <Button
              asChild
              className="w-full bg-primary hover:bg-primary/90 text-white rounded-full"
            >
              <Link href="/login">Área do Cliente</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
