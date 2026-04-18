"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Zap, ShoppingBag, Package } from "lucide-react"
import { ProntaEntregaModal } from "./pronta-entrega-modal"

export function ActionBanners() {
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <div className="w-full">
        <div className="flex gap-0 items-stretch w-full">
          <div
            className="relative overflow-hidden p-6 flex items-center justify-between flex-1"
            style={{
              minWidth: "948px",
              height: "131px",
              background: "linear-gradient(to right, #034C81, #6BC9FF, #034C81)",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-white/20 backdrop-blur-sm p-3 flex-shrink-0">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1">PRONTA ENTREGA</h3>
                <p className="text-white/90 text-sm">Produtos disponíveis para envio imediato</p>
              </div>
            </div>
            <Button
              onClick={() => setShowModal(true)}
              className="bg-white hover:bg-white/90 font-semibold rounded-lg px-6 h-10 flex-shrink-0 ml-4"
              style={{ color: "#034C81" }}
            >
              <Package className="h-4 w-4 mr-2" />
              Acessar Pronta Entrega
            </Button>
          </div>

          <div
            className="relative overflow-hidden p-6 flex items-center justify-between flex-1"
            style={{
              minWidth: "522px",
              height: "131px",
              background: "linear-gradient(to right, #06B6D4, #334155, #06B6D4)",
            }}
          >
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-white/20 backdrop-blur-sm p-3 flex-shrink-0">
                <ShoppingBag className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1">LOJA KAWAILOA</h3>
                <p className="text-white/90 text-sm">Compre online direto do nosso varejo</p>
              </div>
            </div>
            <Button
              asChild
              className="bg-white text-amber-600 hover:bg-white/90 font-semibold rounded-lg px-6 h-10 flex-shrink-0 ml-4"
            >
              <Link href="https://kawailoa.meloja.com.br/" target="_blank" className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                Acessar Loja
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <ProntaEntregaModal open={showModal} onOpenChange={setShowModal} />
    </>
  )
}
