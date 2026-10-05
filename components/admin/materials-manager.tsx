"use client"

import type React from "react"
import { useMemo, useState } from "react"
import {
  ChevronDown, ChevronRight, ExternalLink, Folder, Link2, Pencil, Plus, Trash2, Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { BrandLogo } from "@/components/brand-banner"
import { SECTION_META, typeConfig } from "@/components/materials/material-config"
import { CATALOG_MARKETING_BRANDS } from "@/lib/products"
import { getBrandThemeByName, DEFAULT_BRAND_THEME } from "@/lib/brand-themes"
import {
  addMaterial, updateMaterial, deleteMaterial, materialSection, groupByCollection, SECTION_TYPES,
  type MarketingMaterial, type MaterialType, type MaterialSection,
} from "@/lib/marketing"

type UploadFn = (kind: "file", file: File) => Promise<{ url: string }>

/**
 * Admin form + brand/collection folder list for one section of
 * marketing_materials (Marketing or Treinamentos).
 */
export function MaterialsManager({
  section,
  materials: allMaterials,
  onChanged,
  uploadFile,
}: {
  section: MaterialSection
  materials: MarketingMaterial[]
  onChanged: () => Promise<void>
  uploadFile: UploadFn
}) {
  const meta = SECTION_META[section]
  const types = SECTION_TYPES[section]
  const materials = useMemo(
    () => allMaterials.filter((m) => materialSection(m.type) === section),
    [allMaterials, section],
  )

  const [editing, setEditing] = useState<MarketingMaterial | null>(null)
  const [mBrand, setMBrand] = useState("")
  const [mType, setMType] = useState<MaterialType | "">("")
  const [mTitle, setMTitle] = useState("")
  const [mDescription, setMDescription] = useState("")
  const [mLink, setMLink] = useState("")
  const [mCollection, setMCollection] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const resetForm = () => {
    setEditing(null)
    setMBrand(""); setMType(""); setMTitle(""); setMDescription(""); setMLink(""); setMCollection("")
  }

  const loadForEdit = (m: MarketingMaterial) => {
    setEditing(m)
    setMBrand(m.brand); setMType(m.type); setMTitle(m.title)
    setMDescription(m.description); setMLink(m.link); setMCollection(m.collection)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ""
    if (!file) return
    setIsUploading(true)
    try {
      const up = await uploadFile("file", file)
      setMLink(up.url)
      if (!mTitle) setMTitle(file.name.replace(/\.[^/.]+$/, ""))
    } catch (err) { alert(err instanceof Error ? err.message : "Falha no upload") }
    finally { setIsUploading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mBrand || !mType || !mTitle || !mLink) { alert("Preencha marca, tipo, título e link"); return }
    const data = { brand: mBrand, type: mType as MaterialType, title: mTitle, description: mDescription, link: mLink, collection: mCollection.trim() }
    if (editing) await updateMaterial(editing.id, data)
    else await addMaterial(data)
    await onChanged(); resetForm()
  }

  const handleDelete = async (id: string) => {
    if (confirm("Remover este item?")) { await deleteMaterial(id); await onChanged() }
  }

  const toggle = (key: string) => setExpanded((prev) => {
    const next = new Set(prev)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    return next
  })

  // brand → collection → items
  const tree = useMemo(() => CATALOG_MARKETING_BRANDS.map((brand) => {
    const items = materials.filter((m) => m.brand === brand)
    return { brand, count: items.length, folders: groupByCollection(items) }
  }), [materials])

  // Existing folder names for the selected brand, to keep naming consistent
  const collectionSuggestions = useMemo(
    () => groupByCollection(materials.filter((m) => m.brand === mBrand && m.collection.trim())).map((f) => f.name),
    [materials, mBrand],
  )
  const datalistId = `collections-${section}`

  return (
    <>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#0F172A]">{meta.title}</h2>
        <p className="text-sm text-muted-foreground">
          {section === "treinamentos"
            ? "Cole o link do vídeo (YouTube, Vimeo, Google Drive) ou envie o arquivo. Os vídeos tocam direto na área do cliente."
            : "Envie um arquivo ou cole um link de Drive, OneDrive ou Dropbox para os clientes acessarem"}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add / Edit form */}
        <Card className="border-border/60 shadow-sm h-fit">
          <CardHeader className="pb-3 pt-5 px-5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                {editing ? <><Pencil className="h-4 w-4" />Editar</> : <><Plus className="h-4 w-4" />Adicionar</>}
              </CardTitle>
              {editing && <Button variant="outline" size="sm" onClick={resetForm}>Cancelar</Button>}
            </div>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Marca <span className="text-destructive">*</span></Label>
                  <Select value={mBrand} onValueChange={setMBrand}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{CATALOG_MARKETING_BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tipo <span className="text-destructive">*</span></Label>
                  <Select value={mType} onValueChange={(v) => setMType(v as MaterialType)}><SelectTrigger className="h-9"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Título <span className="text-destructive">*</span></Label>
                <Input value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder={section === "treinamentos" ? "Ex: Apresentação Verão 27 — Masculino" : "Ex: Lookbook Verão 2025"} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pasta (Coleção / Temporada)</Label>
                <Input value={mCollection} onChange={(e) => setMCollection(e.target.value)} placeholder="Ex: Verão 2027" className="h-9" list={datalistId} />
                <datalist id={datalistId}>{collectionSuggestions.map((c) => <option key={c} value={c} />)}</datalist>
                <p className="text-xs text-muted-foreground/60">Itens com a mesma coleção ficam na mesma pasta. Sem coleção → pasta “Geral”.</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Descrição</Label>
                <Textarea value={mDescription} onChange={(e) => setMDescription(e.target.value)} placeholder="Descrição (opcional)" rows={2} className="resize-none" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Arquivo</Label>
                <label className={`flex flex-col items-center justify-center w-full h-20 border-2 border-dashed rounded-xl cursor-pointer transition-all ${isUploading ? "opacity-50 cursor-not-allowed border-border" : "border-border hover:border-primary/50 hover:bg-primary/5"}`}>
                  <div className="flex flex-col items-center gap-1 text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    <span className="text-xs font-medium">
                      {isUploading ? "Enviando..." : mLink ? "Arquivo enviado ✓" : "Clique para enviar um arquivo"}
                    </span>
                  </div>
                  <input type="file" accept={section === "treinamentos" ? "video/*,application/pdf" : undefined} onChange={handleFileChange} disabled={isUploading} className="hidden" />
                </label>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Link <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                  <Input value={mLink} onChange={(e) => setMLink(e.target.value)} placeholder={section === "treinamentos" ? "https://youtube.com/watch?v=..." : "https://drive.google.com/..."} className="h-9 pl-9" />
                </div>
                <p className="text-xs text-muted-foreground/60">Preenchido automaticamente ao enviar um arquivo.</p>
              </div>
              <Button type="submit" className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white">
                {editing ? <><Pencil className="mr-2 h-4 w-4" />Salvar Alterações</> : <><Plus className="mr-2 h-4 w-4" />Adicionar</>}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Brand / folder tree */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
              <meta.icon className="h-4 w-4" />{meta.title} ({materials.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-2">
            {tree.map(({ brand, count, folders }) => {
              const theme = getBrandThemeByName(brand) ?? { ...DEFAULT_BRAND_THEME, name: brand, label: brand.slice(0, 3).toUpperCase() }
              const open = expanded.has(brand)
              return (
                <div key={brand} className="rounded-lg border border-border/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggle(brand)}
                    disabled={count === 0}
                    className="w-full flex items-center gap-3 p-2 pr-3 bg-white hover:bg-muted/40 disabled:hover:bg-white disabled:opacity-60 transition-colors"
                  >
                    <span className={`h-9 w-14 rounded-md bg-linear-to-br ${theme.banner} flex items-center justify-center shrink-0`}>
                      <BrandLogo brand={theme} className="h-5 max-w-11 text-[10px]" />
                    </span>
                    <span className="flex-1 text-left text-sm font-semibold text-[#0F172A]">{brand}</span>
                    <span className="text-[10px] bg-muted text-muted-foreground rounded-full px-2 py-0.5">{count}</span>
                    {count > 0 && (open ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />)}
                  </button>

                  {open && (
                    <div className="border-t border-border/60 bg-muted/20 p-2 space-y-2">
                      {folders.map(({ name: folder, items }) => (
                        <div key={folder}>
                          <p className="flex items-center gap-1.5 px-1 py-1 text-xs font-semibold text-muted-foreground">
                            <Folder className="h-3.5 w-3.5" />{folder}
                            <span className="font-normal opacity-70">· {items.length}</span>
                          </p>
                          <div className="space-y-1.5 pl-3 border-l border-border/60 ml-2.5">
                            {items.map((m) => {
                              const cfg = typeConfig(m.type)
                              const Icon = cfg.icon
                              return (
                                <div key={m.id} className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-white transition-colors ${editing?.id === m.id ? "border-primary/60" : "border-border/60"}`}>
                                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                    <span className={`inline-flex items-center justify-center h-7 w-7 rounded-md shrink-0 ${cfg.bg}`}><Icon className={`h-3.5 w-3.5 ${cfg.color}`} /></span>
                                    <div className="min-w-0">
                                      <p className="font-medium text-sm text-[#0F172A] truncate">{m.title}</p>
                                      <p className="text-xs text-muted-foreground">{m.type}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild><a href={m.link} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3.5 w-3.5" /></a></Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-muted" onClick={() => loadForEdit(m)}><Pencil className="h-3.5 w-3.5" /></Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(m.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
            {materials.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <meta.icon className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Nenhum item adicionado ainda</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
