"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, Phone, Instagram } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function ContactSection() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    message: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contato",
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      })
      if (!res.ok) throw new Error("Falha ao enviar")

      toast({
        title: "Mensagem enviada!",
        description: "Entraremos em contato em breve.",
      })
      setFormData({ email: "", name: "", message: "" })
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
    <section id="contato" className="py-16 md:py-24 bg-secondary">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold text-white text-balance mb-4">
            VAMOS{" "}
            <span className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 bg-clip-text text-transparent">
              CONVERSAR?
            </span>
          </h2>
          <p className="text-white/80 text-lg">Entre em contato conosco</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/20 p-3">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">Email</h3>
                <a href="mailto:ricardinho@kawailoa.com" className="text-white/70 hover:text-primary transition-colors">
                  ricardinho@kawailoa.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/20 p-3">
                <Phone className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">Telefone</h3>
                <a href="tel:+5519981005912" className="text-white/70 hover:text-primary transition-colors">
                  +55 19 98100-5912
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/20 p-3">
                <Instagram className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">Instagram</h3>
                <a
                  href="https://instagram.com/kawailoarep"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/70 hover:text-primary transition-colors"
                >
                  @kawailoarep
                </a>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="contact-email" className="text-white">
                  Email *
                </Label>
                <Input
                  id="contact-email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-name" className="text-white">
                  Nome *
                </Label>
                <Input
                  id="contact-name"
                  placeholder="Seu nome"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact-message" className="text-white">
                  Mensagem *
                </Label>
                <Textarea
                  id="contact-message"
                  placeholder="Sua mensagem"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                  rows={5}
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 resize-none"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Enviando..." : "Enviar Mensagem"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
