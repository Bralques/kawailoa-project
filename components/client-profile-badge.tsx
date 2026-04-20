"use client"

import { useEffect, useState } from "react"
import { getClientId } from "@/lib/auth"
import { getClientById, formatCnpj, type Client } from "@/lib/clients"
import { Building2 } from "lucide-react"

export function ClientProfileBadge() {
  const [client, setClient] = useState<Client | null>(null)

  useEffect(() => {
    const id = getClientId()
    if (!id) return
    getClientById(id).then(setClient)
  }, [])

  if (!client) return null

  const displayName = client.tradeName || client.companyName

  return (
    <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-muted/60 border border-border/50">
      <div className="h-7 w-7 rounded-md bg-[#0F172A] flex items-center justify-center shrink-0">
        <span className="text-white text-[11px] font-black leading-none">
          {displayName.charAt(0).toUpperCase()}
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#0F172A] truncate max-w-36 leading-tight">
          {displayName}
        </p>
        <p className="text-[10px] text-muted-foreground font-mono leading-tight">
          {formatCnpj(client.cnpj)}
        </p>
      </div>
      <Building2 className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
    </div>
  )
}
