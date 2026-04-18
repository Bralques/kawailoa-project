"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Megaphone, Package, ClipboardList } from "lucide-react"

const TABS = [
  { label: "Catálogos",      href: "/catalogs",       icon: BookOpen },
  { label: "Marketing",      href: "/marketing",      icon: Megaphone },
  { label: "Pronta Entrega", href: "/pronta-entrega", icon: Package },
  { label: "Pedidos",        href: "/pedidos",        icon: ClipboardList },
]

export function ClientNav() {
  const pathname = usePathname()

  return (
    <nav className="hidden sm:flex items-center gap-1 p-1 bg-muted rounded-xl border border-border/60 ml-2">
      {TABS.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/")
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
              active
                ? "bg-[#0F172A] text-white shadow-sm ring-2 ring-amber-400"
                : "text-muted-foreground hover:text-foreground hover:bg-background"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
