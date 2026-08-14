"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { loginAdmin, loginClient, setClientPassword, isAuthenticated, getRole } from "@/lib/auth"
import { maskCnpj } from "@/lib/clients"
import Link from "next/link"
import { Eye, EyeOff, ArrowLeft, Lock, Building2, ChevronRight, KeyRound } from "lucide-react"

const BRANDS = ["Volcom", "Hang Loose", "Hurley", "Rusty", "Vissla", "Okdok", "Allabard"]

type LoginMode = "client" | "admin"

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<LoginMode>("client")

  const [cnpj, setCnpj] = useState("")
  const [clientPasswordInput, setClientPasswordInput] = useState("")
  const [adminPassword, setAdminPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // First-access forced password reset
  const [resetStep, setResetStep] = useState(false)
  const [pendingClient, setPendingClient] = useState<{ id: string; name: string } | null>(null)
  const [currentPasswordForReset, setCurrentPasswordForReset] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [resetLoading, setResetLoading] = useState(false)
  const [resetError, setResetError] = useState("")

  // If already authenticated, redirect to the right area
  useEffect(() => {
    if (isAuthenticated()) {
      router.replace(getRole() === "admin" ? "/admin" : "/catalogs")
    }
  }, [router])

  const handleCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCnpj(maskCnpj(e.target.value))
    setError("")
  }

  const switchMode = (next: LoginMode) => {
    setMode(next)
    setCnpj("")
    setClientPasswordInput("")
    setAdminPassword("")
    setError("")
    setShowPassword(false)
  }

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    const result = await loginClient(cnpj, clientPasswordInput)

    if ("error" in result) {
      setError(result.error)
      setIsLoading(false)
      return
    }

    if (result.mustResetPassword) {
      setPendingClient({ id: result.clientId, name: result.clientName })
      setCurrentPasswordForReset(clientPasswordInput)
      setResetStep(true)
      setIsLoading(false)
      return
    }

    router.push("/catalogs")
  }

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 300))
    const result = await loginAdmin(adminPassword)

    if ("error" in result) {
      setError(result.error)
      setIsLoading(false)
      return
    }

    router.push("/admin")
  }

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setResetError("")

    if (newPassword.length < 4) {
      setResetError("A nova senha precisa ter pelo menos 4 caracteres.")
      return
    }
    if (newPassword !== confirmPassword) {
      setResetError("As senhas não coincidem.")
      return
    }
    if (!pendingClient) return

    setResetLoading(true)
    const { error: err } = await setClientPassword(pendingClient.id, currentPasswordForReset, newPassword)
    setResetLoading(false)

    if (err) {
      setResetError(err)
      return
    }

    router.push("/catalogs")
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Left panel — brand identity ── */}
      <div className="relative hidden lg:flex lg:w-[42%] flex-col justify-between bg-[#0F172A] p-10 overflow-hidden">
        {/* Decorative waves */}
        <svg className="absolute bottom-0 left-0 w-full opacity-10" viewBox="0 0 1200 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,100 C150,200 350,0 600,100 C850,200 1050,0 1200,100 L1200,200 L0,200 Z" fill="white" />
        </svg>
        <svg className="absolute bottom-0 left-0 w-full opacity-5" viewBox="0 0 1200 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,150 C200,50 400,200 600,150 C800,100 1000,200 1200,150 L1200,200 L0,200 Z" fill="white" />
        </svg>

        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white/90 text-sm transition-colors w-fit">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao site
        </Link>

        <div className="space-y-10">
          <div className="space-y-4">
            <Image src="/logo-white.png" alt="Kawailoa Representações" width={160} height={60} className="h-16 w-auto object-contain" priority />
            <p className="text-lg text-white/60 leading-relaxed max-w-xs">
              Plataforma exclusiva para revendedores credenciados.
            </p>
            <p className="text-sm text-white/40 leading-relaxed max-w-xs">
              Acesse catálogos digitais e materiais de marketing das marcas representadas.
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/30 mb-3">
              Marcas representadas
            </p>
            {BRANDS.map((brand) => (
              <div key={brand} className="flex items-center gap-3">
                <span className="w-1 h-1 rounded-full bg-white/30 inline-block" />
                <span className="text-sm text-white/60 font-medium">{brand}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/25 leading-relaxed">
          Acesso restrito a revendedores credenciados.<br />
          Contate a Kawailoa para solicitar seu cadastro.
        </p>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white px-6 py-10 lg:px-12 xl:px-16">

        {/* Mobile back link */}
        <div className="w-full max-w-sm mb-8 lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Link>
        </div>

        <div className="w-full max-w-sm space-y-8">

          {/* Mobile logo */}
          <div className="flex flex-col items-center lg:hidden">
            <Image src="/logo-dark.png" alt="Kawailoa" width={140} height={52} className="h-14 w-auto object-contain" priority />
          </div>

          {/* ── FORCED PASSWORD RESET (first access) ── */}
          {resetStep && pendingClient && (
            <>
              <div className="space-y-1">
                <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <KeyRound className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Defina sua senha</h2>
                <p className="text-sm text-muted-foreground">
                  Primeiro acesso de <span className="font-semibold text-foreground">{pendingClient.name}</span>. Escolha uma senha só sua para os próximos logins.
                </p>
              </div>

              <form onSubmit={handleResetSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium text-[#0F172A]">
                    Nova senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Mínimo 4 caracteres"
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setResetError("") }}
                      required
                      className={`h-11 pl-10 pr-10 ${resetError ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-[#0F172A]">
                    Confirmar nova senha
                  </Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Repita a nova senha"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setResetError("") }}
                    required
                    className={`h-11 ${resetError ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
                  />
                  {resetError && (
                    <p className="text-xs text-destructive flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-destructive inline-block" />
                      {resetError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={resetLoading || !newPassword || !confirmPassword}
                  className="w-full h-11 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:bg-[#0F172A]/50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  {resetLoading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    "Salvar e entrar"
                  )}
                </button>
              </form>
            </>
          )}

          {/* ── CLIENT MODE ── */}
          {!resetStep && mode === "client" && (
            <>
              <div className="space-y-1 hidden lg:block">
                <h2 className="text-2xl font-bold text-[#0F172A]">Acesso do cliente</h2>
                <p className="text-sm text-muted-foreground">
                  Digite seu CNPJ e senha para acessar a plataforma.
                </p>
              </div>

              <form onSubmit={handleClientSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="cnpj" className="text-sm font-medium text-[#0F172A]">
                    CNPJ da empresa
                  </Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input
                      id="cnpj"
                      type="text"
                      inputMode="numeric"
                      placeholder="00.000.000/0000-00"
                      value={cnpj}
                      onChange={handleCnpjChange}
                      required
                      className={`h-11 pl-10 font-mono tracking-wide ${error ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground/60">
                    Pode digitar apenas os 8 primeiros dígitos (raiz do CNPJ).
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientPassword" className="text-sm font-medium text-[#0F172A]">
                    Senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input
                      id="clientPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Sua senha"
                      value={clientPasswordInput}
                      onChange={(e) => { setClientPasswordInput(e.target.value); setError("") }}
                      required
                      className={`h-11 pl-10 pr-10 ${error ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground/60">
                    Primeiro acesso? Use os 4 primeiros dígitos do CNPJ como senha.
                  </p>
                  {error && (
                    <p className="text-xs text-destructive flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-destructive inline-block" />
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !cnpj || !clientPasswordInput}
                  className="w-full h-11 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:bg-[#0F172A]/50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Acessar plataforma"
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/60" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs text-muted-foreground/60">Não tem acesso?</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center space-y-1.5">
                  <p className="text-sm text-muted-foreground">
                    Seja um revendedor credenciado da Kawailoa e receba acesso aos catálogos e materiais exclusivos.
                  </p>
                  <Link href="/#seja-revendedor" className="inline-block text-sm font-semibold text-primary hover:underline underline-offset-4 transition-colors">
                    Solicitar credenciamento →
                  </Link>
                  <p className="text-xs text-muted-foreground/60 pt-1">
                    Esqueceu sua senha? Fale com a equipe Kawailoa para resetar.
                  </p>
                </div>

                {/* Admin toggle */}
                <button
                  type="button"
                  onClick={() => switchMode("admin")}
                  className="w-full flex items-center justify-between text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors pt-2 border-t border-border/40"
                >
                  <span>Equipe Kawailoa?</span>
                  <span className="flex items-center gap-1">
                    Acesso administrativo
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </button>
              </div>
            </>
          )}

          {/* ── ADMIN MODE ── */}
          {!resetStep && mode === "admin" && (
            <>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => switchMode("client")}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar ao acesso de clientes
                </button>
                <h2 className="text-2xl font-bold text-[#0F172A]">Acesso administrativo</h2>
                <p className="text-sm text-muted-foreground">Restrito à equipe Kawailoa.</p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="adminPassword" className="text-sm font-medium text-[#0F172A]">
                    Senha
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input
                      id="adminPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Senha administrativa"
                      value={adminPassword}
                      onChange={(e) => { setAdminPassword(e.target.value); setError("") }}
                      required
                      className={`h-11 pl-10 pr-10 ${error ? "border-destructive focus-visible:ring-destructive/20" : ""}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {error && (
                    <p className="text-xs text-destructive flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-destructive inline-block" />
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !adminPassword}
                  className="w-full h-11 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:bg-[#0F172A]/50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Entrar como Admin"
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
