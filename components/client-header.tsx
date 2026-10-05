"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ClientNav } from "@/components/client-nav"
import { ClientProfileBadge } from "@/components/client-profile-badge"
import { logout, getRole } from "@/lib/auth"

export function ClientHeader() {
  const router = useRouter()
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    setUserRole(getRole())
  }, [])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <header className="border-b border-border/40 bg-white sticky top-0 z-40 shadow-sm">
      <div className="container px-4 md:px-6 flex h-16 items-center justify-between">
        <div className="flex items-center gap-4">
          <Image src="/logo-dark.png" alt="Kawailoa" width={110} height={40} className="h-9 w-auto object-contain" priority />
          <ClientNav />
        </div>
        <div className="flex items-center gap-2">
          <ClientProfileBadge />
          {userRole === "admin" && (
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline ml-1.5">Admin</span>
              </Link>
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline ml-1.5">Sair</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
