"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Handshake } from "lucide-react"

const brands = ["Volcom", "Hang Loose", "Hurley", "Rusty", "Vissla", "Okdok", "Allabard", "Times de Futebol", "Farm Rio ETC"]

export function ResellerFormSection() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    storeName: "",
    cnpj: "",
    city: "",
    currentBrands: "",
    instagram: "",
    email: "",
    phone: "",
    contactName: "",
    interestedBrands: [] as string[],
  })

  const handleBrandToggle = (brand: string) => {
    setFormData((prev) => ({
      ...prev,
      interestedBrands: prev.interestedBrands.includes(brand)
        ? prev.interestedBrands.filter((b) => b !== brand)
        : [...prev.interestedBrands, brand],
    }))
  }

  const handleSelectAllBrands = () => {
    setFormData((prev) => ({
      ...prev,
      interestedBrands: prev.interestedBrands.length === brands.length ? [] : [...brands],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Validate all fields
    if (
      !formData.storeName ||
      !formData.cnpj ||
      !formData.city ||
      !formData.currentBrands ||
      !formData.instagram ||
      !formData.email ||
      !formData.phone ||
      !formData.contactName ||
      formData.interestedBrands.length === 0
    ) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos do formulário.",
        variant: "destructive",
      })
      setIsSubmitting(false)
      return
    }

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "revendedor",
          name: formData.storeName,
          email: formData.email,
          phone: formData.phone,
          data: {
            cnpj: formData.cnpj,
            city: formData.city,
            currentBrands: formData.currentBrands,
            instagram: formData.instagram,
            contactName: formData.contactName,
            interestedBrands: formData.interestedBrands,
          },
        }),
      })
      if (!res.ok) throw new Error("Falha ao enviar")

      toast({
        title: "Cadastro enviado com sucesso!",
        description: "Entraremos em contato em breve.",
      })

      setFormData({
        storeName: "",
        cnpj: "",
        city: "",
        currentBrands: "",
        instagram: "",
        email: "",
        phone: "",
        contactName: "",
        interestedBrands: [],
      })
    } catch {
      toast({
        title: "Erro ao enviar",
        description: "Tente novamente ou fale pelo WhatsApp.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <section id="seja-revendedor" className="py-16 md:py-24 bg-gradient-to-b from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-16">
              <div className="flex justify-center mb-6">
                <div className="rounded-full bg-primary/10 p-5">
                  <Handshake className="h-12 w-12 text-primary" />
                </div>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-balance mb-6">
                SEJA UM{" "}
                <span className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 bg-clip-text text-transparent">
                  REVENDEDOR
                </span>
              </h2>
              <p className="text-xl text-muted-foreground text-balance">
                Faça parte da família KAWAILOA e leve as melhores marcas de surf e streetwear para sua loja
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-10 md:p-14">
              <div className="mb-10">
                <h3 className="text-2xl font-bold mb-3">Informações da Loja</h3>
                <p className="text-base text-muted-foreground">Todos os campos são obrigatórios</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-3">
                  <Label htmlFor="storeName" className="text-base">
                    Nome da Loja *
                  </Label>
                  <Input
                    id="storeName"
                    placeholder="Digite o nome da sua loja"
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                    required
                    className="h-14 text-base"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label htmlFor="cnpj" className="text-base">
                      CNPJ *
                    </Label>
                    <Input
                      id="cnpj"
                      placeholder="00.000.000/0000-00"
                      value={formData.cnpj}
                      onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                      required
                      className="h-14 text-base"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="city" className="text-base">
                      Cidade *
                    </Label>
                    <Input
                      id="city"
                      placeholder="Cidade da loja"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      required
                      className="h-14 text-base"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="currentBrands" className="text-base">
                    Marcas que Trabalham *
                  </Label>
                  <Input
                    id="currentBrands"
                    placeholder="Ex: Nike, Adidas, Oakley"
                    value={formData.currentBrands}
                    onChange={(e) => setFormData({ ...formData, currentBrands: e.target.value })}
                    required
                    className="h-14 text-base"
                  />
                </div>

                <div className="space-y-5">
                  <Label className="text-base">Marcas de Interesse *</Label>
                  <p className="text-base text-muted-foreground">Selecione uma ou mais marcas</p>

                  <div className="flex items-center space-x-3 pb-4 border-b">
                    <Checkbox
                      id="all-brands"
                      checked={formData.interestedBrands.length === brands.length}
                      onCheckedChange={handleSelectAllBrands}
                      className="h-5 w-5"
                    />
                    <label htmlFor="all-brands" className="text-base font-semibold leading-none cursor-pointer">
                      Todas as Marcas
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    {brands.map((brand) => (
                      <div key={brand} className="flex items-center space-x-3">
                        <Checkbox
                          id={brand}
                          checked={formData.interestedBrands.includes(brand)}
                          onCheckedChange={() => handleBrandToggle(brand)}
                          className="h-5 w-5"
                        />
                        <label htmlFor={brand} className="text-base leading-none cursor-pointer">
                          {brand}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-8 space-y-8">
                  <h3 className="text-2xl font-bold">Informações de Contato</h3>

                  <div className="grid md:grid-cols-3 gap-8">
                    <div className="space-y-3">
                      <Label htmlFor="email" className="text-base">
                        Email *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="h-14 text-base"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="phone" className="text-base">
                        Telefone *
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="(00) 00000-0000"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        className="h-14 text-base"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="contactName" className="text-base">
                        Nome *
                      </Label>
                      <Input
                        id="contactName"
                        type="text"
                        placeholder="Nome do responsável"
                        value={formData.contactName}
                        onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                        required
                        className="h-14 text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="instagram" className="text-base">
                      Instagram da Loja *
                    </Label>
                    <Input
                      id="instagram"
                      placeholder="@sualojaaqui"
                      value={formData.instagram}
                      onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                      required
                      className="h-14 text-base"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-16 text-lg bg-primary hover:bg-primary/90"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Enviando..." : "Enviar Cadastro"}
                </Button>

                <p className="text-sm text-center text-muted-foreground">
                  Ao enviar este formulário, você concorda com nossos termos de uso
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
      <Toaster />
    </>
  )
}
