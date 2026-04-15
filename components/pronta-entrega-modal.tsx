"use client"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle2, ExternalLink } from "lucide-react"

interface ProntaEntregaModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProntaEntregaModal({ open, onOpenChange }: ProntaEntregaModalProps) {
  const handleContinue = () => {
    window.open("https://b2b.surfco.com.br", "_blank")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-[#034C81] to-[#6BC9FF] bg-clip-text text-transparent">
            Instruções de Compra - Pronta Entrega
          </DialogTitle>
          <DialogDescription className="text-base mt-4">
            Antes de acessar o portal B2B, confira as informações importantes:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-cyan-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Pedido Mínimo</h4>
                <p className="text-sm text-muted-foreground">
                  O valor mínimo de pedido é R$ 500,00 para compras de pronta entrega.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-cyan-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Marcas Liberadas</h4>
                <p className="text-sm text-muted-foreground">
                  Volcom, Hang Loose, Hurley, Rusty, Vissla e Okdok disponíveis para pronta entrega.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-cyan-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Prazo de Entrega</h4>
                <p className="text-sm text-muted-foreground">
                  Produtos em estoque são enviados em até 2 dias úteis após confirmação do pagamento.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-cyan-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Formas de Pagamento</h4>
                <p className="text-sm text-muted-foreground">
                  Aceitamos PIX, boleto bancário e cartão de crédito (parcelamento disponível).
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button
              onClick={handleContinue}
              className="flex-1 bg-gradient-to-r from-[#034C81] to-[#6BC9FF] hover:opacity-90"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Acessar Portal B2B
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
