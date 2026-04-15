"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { isAdmin, isAuthenticated } from "@/lib/auth"

/**
 * Wraps pages that require admin access.
 * - Not authenticated → redirects to /login
 * - Authenticated as client → redirects to /catalogs (access denied)
 * - Authenticated as admin → renders children
 */
export function AdminRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login")
    } else if (!isAdmin()) {
      // Client trying to access admin — redirect to their area
      router.push("/catalogs")
    } else {
      setIsChecking(false)
    }
  }, [router])

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Verificando acesso...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
