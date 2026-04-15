import { Button } from "@/components/ui/button"
import { Package } from "lucide-react"
import Link from "next/link"

export function ReadyDeliveryBanner() {
  return (
    <section className="py-8 bg-primary text-primary-foreground">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Package className="h-8 w-8" />
            <div>
              <h3 className="text-xl font-bold">Pronta Entrega</h3>
              <p className="text-sm text-primary-foreground/90">
                Clientes cadastrados: acesse nosso estoque disponível
              </p>
            </div>
          </div>
          <Button asChild size="lg" variant="secondary">
            <Link href="https://b2b.surfco.com.br" target="_blank" rel="noopener noreferrer">
              Acessar Pronta Entrega
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
