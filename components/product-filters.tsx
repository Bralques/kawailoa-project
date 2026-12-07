"use client"

import { useState } from "react"
import { STORE_BRANDS, CATEGORIES, getSubcategories } from "@/lib/products"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { X, SlidersHorizontal } from "lucide-react"

interface ProductFiltersProps {
  selectedBrands: string[]
  selectedCategories: string[]
  selectedSubcategories: string[]
  priceRange: [number, number]
  maxPrice: number
  onBrandsChange: (brands: string[]) => void
  onCategoriesChange: (categories: string[]) => void
  onSubcategoriesChange: (subcategories: string[]) => void
  onPriceRangeChange: (range: [number, number]) => void
  onClearFilters: () => void
}

export function ProductFilters({
  selectedBrands,
  selectedCategories,
  selectedSubcategories,
  priceRange,
  maxPrice,
  onBrandsChange,
  onCategoriesChange,
  onSubcategoriesChange,
  onPriceRangeChange,
  onClearFilters,
}: ProductFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const hasFilters = selectedBrands.length > 0 || selectedCategories.length > 0 || selectedSubcategories.length > 0 || priceRange[0] > 0 || priceRange[1] < maxPrice

  const toggleBrand = (brand: string) => {
    if (selectedBrands.includes(brand)) {
      onBrandsChange(selectedBrands.filter((b) => b !== brand))
    } else {
      onBrandsChange([...selectedBrands, brand])
    }
  }

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      onCategoriesChange(selectedCategories.filter((c) => c !== category))
    } else {
      onCategoriesChange([...selectedCategories, category])
    }
  }

  const toggleSubcategory = (subcategory: string) => {
    if (selectedSubcategories.includes(subcategory)) {
      onSubcategoriesChange(selectedSubcategories.filter((s) => s !== subcategory))
    } else {
      onSubcategoriesChange([...selectedSubcategories, subcategory])
    }
  }

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-[#0F172A]">Filtros</h3>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="text-xs text-muted-foreground">
            Limpar Filtros
          </Button>
        )}
      </div>

      <div>
        <h4 className="font-semibold text-sm text-[#0F172A] mb-3">Marcas</h4>
        <div className="space-y-2.5">
          {STORE_BRANDS.map((brand) => (
            <div key={brand} className="flex items-center gap-2.5">
              <Checkbox
                id={`brand-${brand}`}
                checked={selectedBrands.includes(brand)}
                onCheckedChange={() => toggleBrand(brand)}
              />
              <Label htmlFor={`brand-${brand}`} className="text-sm cursor-pointer">{brand}</Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-sm text-[#0F172A] mb-3">Categorias</h4>
        <div className="space-y-2.5">
          {CATEGORIES.map((category) => (
            <div key={category}>
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id={`cat-${category}`}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => toggleCategory(category)}
                />
                <Label htmlFor={`cat-${category}`} className="text-sm cursor-pointer">{category}</Label>
              </div>
              {getSubcategories(category).length > 0 && (
                <div className="mt-2.5 ml-6 space-y-2.5">
                  {getSubcategories(category).map((subcategory) => (
                    <div key={subcategory} className="flex items-center gap-2.5">
                      <Checkbox
                        id={`subcat-${subcategory}`}
                        checked={selectedSubcategories.includes(subcategory)}
                        onCheckedChange={() => toggleSubcategory(subcategory)}
                      />
                      <Label htmlFor={`subcat-${subcategory}`} className="text-sm text-muted-foreground cursor-pointer">{subcategory}</Label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-sm text-[#0F172A] mb-3">Faixa de Preco</h4>
        <Slider
          value={[priceRange[0], priceRange[1]]}
          min={0}
          max={maxPrice}
          step={10}
          onValueChange={(value) => onPriceRangeChange([value[0], value[1]])}
          className="mb-2"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>R$ {priceRange[0]}</span>
          <span>R$ {priceRange[1]}</span>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile filter button */}
      <div className="lg:hidden mb-4">
        <Button
          variant="outline"
          onClick={() => setMobileOpen(true)}
          className="gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {hasFilters && (
            <Badge count={selectedBrands.length + selectedCategories.length + selectedSubcategories.length} />
          )}
        </Button>
      </div>

      {/* Mobile filter overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 bg-white p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg">Filtros</h3>
              <button onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-24 bg-white rounded-2xl border border-border/50 p-6">
          {filterContent}
        </div>
      </div>
    </>
  )
}

function Badge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-[#F59E0B] text-white text-xs font-bold">
      {count}
    </span>
  )
}
