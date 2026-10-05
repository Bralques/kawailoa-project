import {
  ImageIcon, Megaphone, BookOpen, Share2, Play, Palette, FileText,
  Clapperboard, Presentation, GraduationCap,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { MaterialSection } from "@/lib/marketing"

export const MATERIAL_TYPE_CONFIG: Record<string, { icon: LucideIcon; color: string; bg: string; border: string }> = {
  "Fotos de Produto":        { icon: ImageIcon,     color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-200" },
  "Campanha":                { icon: Megaphone,     color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
  "Lookbook":                { icon: BookOpen,      color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200" },
  "Mídias Sociais":          { icon: Share2,        color: "text-pink-600",   bg: "bg-pink-50",   border: "border-pink-200" },
  "Vídeos":                  { icon: Play,          color: "text-green-600",  bg: "bg-green-50",  border: "border-green-200" },
  "Guia de Estilo":          { icon: Palette,       color: "text-teal-600",   bg: "bg-teal-50",   border: "border-teal-200" },
  "Outros":                  { icon: FileText,      color: "text-slate-600",  bg: "bg-slate-50",  border: "border-slate-200" },
  "Vídeo de Coleção":        { icon: Clapperboard,  color: "text-rose-600",   bg: "bg-rose-50",   border: "border-rose-200" },
  "Apresentação de Coleção": { icon: Presentation,  color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200" },
  "Treinamento de Produto":  { icon: GraduationCap, color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-200" },
}

export function typeConfig(type: string) {
  return MATERIAL_TYPE_CONFIG[type] ?? MATERIAL_TYPE_CONFIG["Outros"]
}

export const SECTION_META: Record<MaterialSection, {
  title: string
  description: string
  icon: LucideIcon
  countLabel: [string, string]
  ctaLabel: string
  emptyText: string
}> = {
  marketing: {
    title: "Material de Marketing",
    description: "Fotos de produto, campanhas, lookbooks e materiais de divulgação das marcas representadas.",
    icon: Megaphone,
    countLabel: ["material", "materiais"],
    ctaLabel: "Ver materiais",
    emptyText: "Os materiais de marketing serão adicionados em breve pela equipe Kawailoa.",
  },
  treinamentos: {
    title: "Treinamentos",
    description: "Vídeos e apresentações das coleções para preparar sua equipe de vendas.",
    icon: GraduationCap,
    countLabel: ["treinamento", "treinamentos"],
    ctaLabel: "Ver treinamentos",
    emptyText: "Os treinamentos serão adicionados em breve pela equipe Kawailoa.",
  },
}
