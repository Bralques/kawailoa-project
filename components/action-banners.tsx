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
      <div className="w-full flex flex-col md:flex-row">
        <div
          className="relative overflow-hidden p-6 md:p-8 flex items-center justify-between md:flex-1 gap-4"
          style={{ background: "linear-gradient(to right, #034C81, #6BC9FF, #034C81)" }}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="rounded-full bg-white/20 backdrop-blur-sm p-3 shrink-0">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg md:text-xl font-bold text-white mb-0.5">PRONTA ENTREGA</h3>
              <p className="text-white/90 text-sm hidden sm:block">Produtos disponíveis para envio imediato</p>
            </div>
          </div>
          <Button
            onClick={() => setShowModal(true)}
            className="bg-white hover:bg-white/90 font-semibold rounded-lg px-4 md:px-6 h-10 shrink-0"
            style={{ color: "#034C81" }}
          >
            <Package className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Acessar </span>Pronta Entrega
          </Button>
        </div>

        <div
          className="relative overflow-hidden p-6 md:p-8 flex items-center justify-between md:flex-1 gap-4"
          style={{ background: "linear-gradient(to right, #06B6D4, #334155, #06B6D4)" }}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="rounded-full bg-white/20 backdrop-blur-sm p-3 shrink-0">
              <ShoppingBag className="h-6 w-6 text-white" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg md:text-xl font-bold text-white mb-0.5">LOJA KAWAILOA</h3>
              <p className="text-white/90 text-sm hidden sm:block">Compre online direto do nosso varejo</p>
            </div>
          </div>
          <Button
            asChild
            className="bg-white text-[#06B6D4] hover:bg-white/90 font-semibold rounded-lg px-4 md:px-6 h-10 shrink-0"
          >
            <Link href="/pronta-entrega" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Acessar </span>Loja
            </Link>
          </Button>
        </div>
      </div>

      <ProntaEntregaModal open={showModal} onOpenChange={setShowModal} />
    </>
  )
}
