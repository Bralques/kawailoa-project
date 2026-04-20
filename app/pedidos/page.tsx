"use client"

import Image from "next/image"
import Link from "next/link"
import { ProtectedRoute } from "@/components/protected-route"
import { ClientNav } from "@/components/client-nav"
import { Button } from "@/components/ui/button"
import { logout, getRole, getClientId } from "@/lib/auth"
import { getOrdersByClient, type Order } from "@/lib/orders"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { LogOut, Settings, Download, FileText, FileSpreadsheet, Package, Calendar } from "lucide-react"
import { ClientProfileBadge } from "@/components/client-profile-badge"

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "xlsx" || ext === "xls" || ext === "csv") return FileSpreadsheet
  return FileText
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "short", year: "numeric",
  })
}

export default function PedidosPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    const role = getRole()
    const clientId = getClientId()
    setUserRole(role)

    if (role === "admin") {
      setLoading(false)
      return
    }

    if (!clientId) { setLoading(false); return }

    getOrdersByClient(clientId).then((data) => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  const handleLogout = () => { logout(); router.push("/") }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8F9FA]">
        {/* Header */}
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

        <main className="container px-4 md:px-6 py-8 md:py-12 space-y-8">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/70">
              Área Restrita · Representações Kawailoa
            </p>
            <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] leading-tight">
              Meus Pedidos
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg">
              Cópias dos pedidos enviadas pela equipe Kawailoa. Faça o download para consultar.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24 text-muted-foreground text-sm">
              <span className="h-5 w-5 rounded-full border-2 border-border border-t-primary animate-spin mr-3" />
              Carregando pedidos...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-border/60 bg-white py-20 text-center shadow-sm">
              <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
              <h3 className="text-base font-semibold text-muted-foreground mb-1">Nenhum pedido disponível</h3>
              <p className="text-sm text-muted-foreground/70">
                Quando a equipe Kawailoa enviar uma cópia do seu pedido, ela aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const Icon = fileIcon(order.originalName)
                const isExcel = ["xlsx", "xls", "csv"].includes(order.originalName.split(".").pop()?.toLowerCase() ?? "")
                return (
                  <div
                    key={order.id}
                    className="flex items-center gap-4 p-4 md:p-5 rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${isExcel ? "bg-green-50" : "bg-amber-50"}`}>
                      <Icon className={`h-5 w-5 ${isExcel ? "text-green-600" : "text-amber-600"}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#0F172A] truncate">
                        {order.fileName || order.originalName}
                      </p>
                      {order.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{order.description}</p>
                      )}
                      <div className="flex items-center gap-1.5 mt-1">
                        <Calendar className="h-3 w-3 text-muted-foreground/50" />
                        <span className="text-[11px] text-muted-foreground/70">{formatDate(order.uploadedAt)}</span>
                      </div>
                    </div>

                    <a
                      href={order.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Baixar
                    </a>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  )
}
