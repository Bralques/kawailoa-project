"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Mail, Check } from "lucide-react"

export function StoreNewsletter() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubmitted(true)
  }

  return (
    <section className="py-16 md:py-20 bg-[#0F172A]">
      <div className="container max-w-lg mx-auto px-4 md:px-6 text-center">
        <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-5">
          <Mail className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-white mb-3">Fique Conectado</h2>
        <p className="text-white/60 text-sm mb-6">
          Receba novidades, lancamentos e promocoes da Kawailoa Store direto no seu email.
        </p>

        {submitted ? (
          <p className="inline-flex items-center gap-2 text-white font-semibold">
            <Check className="h-5 w-5 text-amber-400" />
            Inscricao confirmada. Obrigado!
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <Input
              type="email"
              required
              placeholder="Seu melhor email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 bg-white/10 border-white/20 text-white placeholder:text-white/40 focus-visible:ring-amber-400"
            />
            <Button type="submit" className="h-11 bg-white text-[#0F172A] hover:bg-white/90 font-semibold px-6 shrink-0">
              Inscrever
            </Button>
          </form>
        )}

        <p className="text-white/40 text-xs mt-6">
          Prefere falar direto?{" "}
          <Link href="/representacao#contato" className="text-white/70 hover:text-white underline underline-offset-2">
            Fale com a Kawailoa
          </Link>
        </p>
      </div>
    </section>
  )
}
