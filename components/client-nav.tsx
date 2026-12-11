"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Megaphone, GraduationCap, Package, ClipboardList, Menu, X } from "lucide-react"

const TABS = [
  { label: "Catálogos / Planilhas", href: "/catalogs", icon: BookOpen },
  { label: "Marketing",      href: "/marketing",      icon: Megaphone },
  { label: "Treinamentos",   href: "/treinamentos",   icon: GraduationCap },
  { label: "Pronta Entrega", href: "https://b2b.surfco.com.br", icon: Package, external: true },
  { label: "Pedidos",        href: "/pedidos",        icon: ClipboardList },
]

export function ClientNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* ── Desktop tab bar ────────────────────────────────────────────── */}
      <nav className="hidden sm:flex items-center gap-1 p-1 bg-muted rounded-xl border border-border/60 ml-2">
        {TABS.map(({ label, href, icon: Icon, external }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              {...(external && { target: "_blank", rel: "noopener noreferrer" })}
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

      {/* ── Mobile hamburger ──────────────────────────────────────────── */}
      <button
        className="sm:hidden ml-2 h-8 w-8 flex items-center justify-center rounded-lg border border-border/60 bg-muted text-muted-foreground hover:text-foreground transition-colors"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu"
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {/* ── Mobile dropdown ───────────────────────────────────────────── */}
      {open && (
        <div className="sm:hidden fixed inset-x-0 top-16 z-50 bg-white border-b border-border/60 shadow-lg">
          {TABS.map(({ label, href, icon: Icon, external }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <Link
                key={href}
                href={href}
                {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-5 py-3.5 text-sm font-medium border-b border-border/40 last:border-0 transition-colors ${
                  active
                    ? "bg-[#0F172A] text-white"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
