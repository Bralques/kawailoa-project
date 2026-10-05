"use client"

import { use } from "react"
import { BrandMaterials } from "@/components/materials/brand-materials"

export default function BrandTreinamentosPage({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = use(params)
  return <BrandMaterials section="treinamentos" slug={brand} />
}
