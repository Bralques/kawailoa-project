"use client"

import { use } from "react"
import { BrandMaterials } from "@/components/materials/brand-materials"

export default function BrandMarketingPage({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = use(params)
  return <BrandMaterials section="marketing" slug={brand} />
}
