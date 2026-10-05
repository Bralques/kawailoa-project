"use client"

/* eslint-disable @next/next/no-img-element */
import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ChevronRight, ExternalLink, Folder, FolderOpen, Play, X } from "lucide-react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { BrandBackdrop, BrandLogo } from "@/components/brand-banner"
import { getBrandTheme, DEFAULT_BRAND_THEME, type BrandTheme } from "@/lib/brand-themes"
import {
  getMarketingMaterials, materialSection, groupByCollection,
  type MarketingMaterial, type MaterialSection,
} from "@/lib/marketing"
import { getVideoEmbed } from "@/lib/video-embed"
import { SECTION_META, typeConfig } from "./material-config"

interface FolderGroup {
  name: string
  items: MarketingMaterial[]
  latest: string
}

/** Materials of one brand, grouped in folders by collection. */
export function BrandMaterials({ section, slug }: { section: MaterialSection; slug: string }) {
  const meta = SECTION_META[section]
  const brand = getBrandTheme(slug) ?? { ...DEFAULT_BRAND_THEME, name: slug, slug }
  const [materials, setMaterials] = useState<MarketingMaterial[]>([])
  const [loaded, setLoaded] = useState(false)
  const [openFolder, setOpenFolder] = useState<string | null>(null)
  const [filterType, setFilterType] = useState<string | null>(null)
  const [playing, setPlaying] = useState<MarketingMaterial | null>(null)

  useEffect(() => {
    getMarketingMaterials().then((all) => {
      setMaterials(all.filter((m) => m.brand === brand.name && materialSection(m.type) === section))
      setLoaded(true)
    })
  }, [brand.name, section])

  const folders = useMemo<FolderGroup[]>(() => {
    return groupByCollection(materials)
      .map(({ name, items }) => ({ name, items, latest: items[0].createdAt }))
      .sort((a, b) => new Date(b.latest).getTime() - new Date(a.latest).getTime())
  }, [materials])

  // A single folder needs no folder screen.
  const activeFolderName = openFolder ?? (folders.length === 1 ? folders[0].name : null)
  const activeFolder = folders.find((f) => f.name === activeFolderName) ?? null

  const typesInFolder = useMemo(
    () => [...new Set(activeFolder?.items.map((m) => m.type) ?? [])],
    [activeFolder],
  )
  const visibleItems = activeFolder?.items.filter((m) => !filterType || m.type === filterType) ?? []

  const selectFolder = (name: string | null) => {
    setOpenFolder(name)
    setFilterType(null)
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#F8F9FA]">
        {/* Brand header */}
        <BrandBackdrop brand={brand} watermark="lg">
          <div className="container px-4 md:px-6 py-8 md:py-10 relative z-10">
            <Button variant="ghost" size="sm" asChild className="text-white/80 hover:text-white hover:bg-white/10 mb-5 -ml-1">
              <Link href={`/${section}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Todas as marcas
              </Link>
            </Button>
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 mb-3">
                <Image src="/logo-white.png" alt="Kawailoa" width={110} height={40} className="h-8 w-auto object-contain opacity-90" />
                <span className="h-6 w-px bg-white/30" />
                <BrandLogo brand={brand} className="h-8 max-w-32" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">{meta.title}</p>
              <h1 className="text-3xl md:text-4xl font-black text-white leading-tight">{brand.name}</h1>
              <p className="text-sm text-white/70">
                {materials.length > 0
                  ? `${materials.length} ${materials.length > 1 ? meta.countLabel[1] : meta.countLabel[0]} em ${folders.length} pasta${folders.length > 1 ? "s" : ""}`
                  : loaded ? "Nenhum conteúdo disponível no momento" : "Carregando..."}
              </p>
            </div>
          </div>
        </BrandBackdrop>

        <main className="container px-4 md:px-6 py-8 md:py-10 space-y-6">
          {loaded && materials.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <meta.icon className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">Nada por aqui ainda</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">{meta.emptyText}</p>
              <Button asChild variant="outline">
                <Link href={`/${section}`}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar às marcas
                </Link>
              </Button>
            </div>
          )}

          {/* Folder list */}
          {!activeFolder && folders.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {folders.map((folder) => (
                <button
                  key={folder.name}
                  type="button"
                  onClick={() => selectFolder(folder.name)}
                  className="group text-left rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-4 flex items-center gap-3"
                >
                  <FolderIcon brand={brand} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[#0F172A] truncate">{folder.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {folder.items.length} {folder.items.length > 1 ? "itens" : "item"} · {new Date(folder.latest).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          )}

          {/* Folder content */}
          {activeFolder && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {folders.length > 1 ? (
                  <button type="button" onClick={() => selectFolder(null)} className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
                    <Folder className="h-4 w-4" />
                    Pastas
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Folder className="h-4 w-4" />Pastas</span>
                )}
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <FolderOpen className="h-4 w-4" />
                  {activeFolder.name}
                </span>
              </div>

              {typesInFolder.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  <TypeChip active={!filterType} onClick={() => setFilterType(null)}>Todos</TypeChip>
                  {typesInFolder.map((t) => (
                    <TypeChip key={t} active={filterType === t} onClick={() => setFilterType(t)}>{t}</TypeChip>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {visibleItems.map((m) =>
                  section === "treinamentos"
                    ? <TrainingCard key={m.id} material={m} brand={brand} onPlay={() => setPlaying(m)} />
                    : <MaterialCard key={m.id} material={m} />,
                )}
              </div>
            </>
          )}
        </main>

        <VideoDialog material={playing} onClose={() => setPlaying(null)} />
      </div>
    </ProtectedRoute>
  )
}

function FolderIcon({ brand }: { brand: BrandTheme }) {
  return (
    <span className={`relative h-11 w-11 shrink-0 rounded-lg bg-linear-to-br ${brand.banner} flex items-center justify-center shadow-sm`}>
      <Folder className="h-5 w-5 text-white" />
    </span>
  )
}

function TypeChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active ? "bg-[#0F172A] text-white border-[#0F172A]" : "bg-white text-muted-foreground border-border/60 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  )
}

function MaterialCard({ material }: { material: MarketingMaterial }) {
  const config = typeConfig(material.type)
  const Icon = config.icon
  return (
    <div className="group rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      <div className={`${config.bg} ${config.border} border-b px-4 py-3 flex items-center`}>
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${config.color}`}>
          <Icon className="h-3.5 w-3.5" />
          {material.type}
        </span>
      </div>
      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex-1">
          <h3 className="font-semibold text-sm text-[#0F172A] leading-snug">{material.title}</h3>
          {material.description && (
            <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">{material.description}</p>
          )}
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-border/40">
          <span className="text-[10px] text-muted-foreground/60">{new Date(material.createdAt).toLocaleDateString("pt-BR")}</span>
          <a
            href={material.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:text-primary transition-colors"
          >
            Acessar
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  )
}

function TrainingCard({ material, brand, onPlay }: { material: MarketingMaterial; brand: BrandTheme; onPlay: () => void }) {
  const embed = getVideoEmbed(material.link)
  const config = typeConfig(material.type)
  const Icon = config.icon
  const thumbnail = embed?.kind === "iframe" ? embed.thumbnail : undefined

  const cover = (
    <div className={`relative aspect-video bg-linear-to-br ${brand.banner} overflow-hidden`}>
      {thumbnail && <img src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      {!thumbnail && (
        <div className="absolute top-3 right-3"><BrandLogo brand={brand} className="h-6 opacity-80" /></div>
      )}
      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
      <span className="absolute inset-0 m-auto h-12 w-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
        {embed ? <Play className="h-5 w-5 text-[#0F172A] ml-0.5" fill="currentColor" /> : <ExternalLink className="h-5 w-5 text-[#0F172A]" />}
      </span>
    </div>
  )

  return (
    <div className="group rounded-xl border border-border/60 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {embed ? (
        <button type="button" onClick={onPlay} className="text-left">{cover}</button>
      ) : (
        <a href={material.link} target="_blank" rel="noopener noreferrer">{cover}</a>
      )}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${config.color}`}>
          <Icon className="h-3.5 w-3.5" />
          {material.type}
        </span>
        <h3 className="font-semibold text-sm text-[#0F172A] leading-snug">{material.title}</h3>
        {material.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{material.description}</p>
        )}
        <span className="mt-auto pt-1 text-[10px] text-muted-foreground/60">{new Date(material.createdAt).toLocaleDateString("pt-BR")}</span>
      </div>
    </div>
  )
}

function VideoDialog({ material, onClose }: { material: MarketingMaterial | null; onClose: () => void }) {
  const embed = material ? getVideoEmbed(material.link) : null
  return (
    <Dialog open={!!material} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="sm:max-w-4xl p-0 gap-0 overflow-hidden bg-black border-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#0F172A] text-white">
          <div className="min-w-0">
            <DialogTitle className="text-sm font-semibold truncate">{material?.title}</DialogTitle>
            <DialogDescription className="text-xs text-white/60 truncate">{material?.collection || material?.type}</DialogDescription>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {material && (
              <Button variant="ghost" size="icon" asChild className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10">
                <a href={material.link} target="_blank" rel="noopener noreferrer" aria-label="Abrir em nova aba"><ExternalLink className="h-4 w-4" /></a>
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10" aria-label="Fechar">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="aspect-video w-full bg-black">
          {embed?.kind === "iframe" && (
            <iframe
              src={embed.src}
              title={material?.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
          {embed?.kind === "file" && <video src={embed.src} controls autoPlay className="h-full w-full" />}
        </div>
      </DialogContent>
    </Dialog>
  )
}
