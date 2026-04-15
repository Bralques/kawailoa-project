import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingBag } from "lucide-react"
import Link from "next/link"

export function RetailStoreSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <Card className="bg-gradient-to-br from-secondary/20 to-accent/20 border-2">
          <CardContent className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-shrink-0">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <ShoppingBag className="h-12 w-12 text-primary" />
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl md:text-4xl font-bold text-balance mb-4">Loja Própria KAWAILOA</h2>
                <p className="text-lg text-muted-foreground text-balance mb-6">
                  Compre diretamente em nossa loja de varejo online. Produtos originais com entrega para todo o Brasil.
                </p>
                <Button asChild size="lg">
                  <Link href="https://kawailoa.meloja.com.br/" target="_blank">
                    Visitar Loja Varejo
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
