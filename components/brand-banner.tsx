/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react"
import { BANNER_STYLE, type BrandTheme } from "@/lib/brand-themes"
import { cn } from "@/lib/utils"

/**
 * Brand banner background. With BANNER_STYLE "dark" it is black with a soft
 * glow in the brand color; brands with `bgImage` show the photo under a dark
 * shade instead. "color" keeps the old brand gradient. Children render on top.
 */
export function BrandBackdrop({
  brand,
  watermark = "md",
  className,
  children,
}: {
  brand: BrandTheme
  watermark?: "md" | "lg"
  className?: string
  children?: ReactNode
}) {
  const photo = BANNER_STYLE !== "color" ? brand.bgImage : undefined
  const dark = BANNER_STYLE !== "color"

  return (
    <div className={cn("relative overflow-hidden", dark ? "bg-[#0A0A0A]" : `bg-linear-to-br ${brand.banner}`, className)}>
      {photo && (
        <>
          <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/20" />
        </>
      )}

      {/* Brand color glow */}
      {dark && !photo && (
        <div
          aria-hidden
          className={cn(
            "absolute rounded-full blur-3xl opacity-30 pointer-events-none",
            brand.dot,
            watermark === "lg" ? "-right-20 -top-24 h-96 w-96" : "-right-10 -top-16 h-48 w-48",
          )}
        />
      )}

      {/* Faded logo watermark */}
      {!photo && (
        brand.logo ? (
          <img
            src={brand.logo}
            alt=""
            aria-hidden
            className={cn(
              "absolute select-none pointer-events-none -rotate-12 object-contain",
              dark ? "opacity-[0.06]" : "opacity-[0.08]",
              watermark === "lg"
                ? "-right-10 top-1/2 -translate-y-1/2 h-[180%] max-w-none hidden md:block"
                : "-left-6 -bottom-10 h-[150%] max-w-none",
            )}
          />
        ) : (
          <span
            aria-hidden
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 font-black text-white/10 select-none pointer-events-none leading-none tracking-tighter",
              watermark === "lg" ? "text-[8rem] hidden md:block" : "text-[5rem]",
            )}
          >
            {brand.label}
          </span>
        )
      )}

      {/* Bottom shade for text legibility */}
      <div className="absolute inset-0 bg-linear-to-t from-black/45 via-black/5 to-transparent pointer-events-none" />

      {/* Brand color line */}
      {dark && <div aria-hidden className={cn("absolute inset-x-0 bottom-0 h-0.5 opacity-80", brand.dot)} />}

      {children}
    </div>
  )
}

/** Small white brand logo, with text fallback for brands without a logo file. */
export function BrandLogo({ brand, className }: { brand: BrandTheme; className?: string }) {
  if (!brand.logo) {
    return (
      <span className={cn("font-black text-white tracking-tight leading-none text-sm", className)}>
        {brand.label}
      </span>
    )
  }
  return (
    <img
      src={brand.logo}
      alt={brand.name}
      className={cn("w-auto max-w-24 object-contain drop-shadow-md", brand.logoSquare ? "h-10" : "h-7", className)}
    />
  )
}
