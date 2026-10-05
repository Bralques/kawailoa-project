/**
 * Visual identity of each brand shown in the restricted area (catálogos,
 * marketing, treinamentos). `name` must match the `brand` value stored in
 * Supabase (see CATALOG_MARKETING_BRANDS).
 *
 * `bgImage` is optional: a photo (without logo) in /public/brands used as
 * the banner background. Current photos are CC0 (Unsplash, via Wikimedia
 * Commons) and can be swapped for official brand campaign images.
 */
/**
 * "dark": black banners (or `bgImage` photos) with white logos.
 * "color": brand-colored gradients.
 */
export const BANNER_STYLE: "dark" | "color" = "dark"

export interface BrandTheme {
  name: string
  slug: string
  description: string
  /** Tailwind gradient stops used as banner background */
  banner: string
  /** Tailwind bg class for the status dot */
  dot: string
  /** Short text fallback when there is no logo */
  label: string
  /** White logo (transparent PNG) */
  logo?: string
  /** Square-ish logos need more height to read at the same size as wide ones */
  logoSquare?: boolean
  bgImage?: string
}

export const BRAND_THEMES: BrandTheme[] = [
  {
    name: "Volcom",
    slug: "volcom",
    description: "Coleções completas, do básico ao lifestyle.",
    banner: "from-red-700 via-red-800 to-red-950",
    dot: "bg-red-400",
    label: "VOL",
    logo: "/logos/volcom-white.png",
    logoSquare: true,
    bgImage: "/brands/volcom.jpg",
  },
  {
    name: "Hang Loose",
    slug: "hang-loose",
    description: "Linha surfwear com o DNA brasileiro.",
    banner: "from-sky-600 via-sky-700 to-blue-900",
    dot: "bg-sky-400",
    label: "HL",
    logo: "/logos/hangloose-white.png",
    bgImage: "/brands/hang-loose.jpg",
  },
  {
    name: "Hurley",
    slug: "hurley",
    description: "Performance e estilo para praia e rua.",
    banner: "from-cyan-600 via-cyan-700 to-slate-800",
    dot: "bg-cyan-400",
    label: "HUR",
    logo: "/logos/hurley-white.png",
    bgImage: "/brands/hurley.jpg",
  },
  {
    name: "Rusty",
    slug: "rusty",
    description: "Street, surf e coleções especiais.",
    banner: "from-orange-600 via-orange-700 to-orange-950",
    dot: "bg-orange-400",
    label: "RST",
    logo: "/logos/rusty-white.png",
    logoSquare: true,
    bgImage: "/brands/rusty.jpg",
  },
  {
    name: "Vissla",
    slug: "vissla",
    description: "Design moderno com foco em conforto.",
    banner: "from-emerald-600 via-emerald-700 to-emerald-950",
    dot: "bg-emerald-400",
    label: "VSL",
    logo: "/logos/vissla-white.png",
    logoSquare: true,
    bgImage: "/brands/vissla.jpg",
  },
  {
    name: "Okdok",
    slug: "okdok",
    description: "Peças casuais para o dia a dia.",
    banner: "from-violet-600 via-violet-700 to-violet-950",
    dot: "bg-violet-400",
    label: "OKD",
    logo: "/logos/okdok-white.png",
    logoSquare: true,
    bgImage: "/brands/okdok.jpg",
  },
  {
    name: "Times",
    slug: "times",
    description: "Materiais oficiais dos clubes parceiros.",
    banner: "from-amber-600 via-amber-700 to-amber-950",
    dot: "bg-amber-400",
    label: "TIMES",
  },
]

export const DEFAULT_BRAND_THEME: BrandTheme = {
  name: "Kawailoa",
  slug: "kawailoa",
  description: "",
  banner: "from-slate-600 to-slate-900",
  dot: "bg-slate-300",
  label: "KWL",
}

export function getBrandTheme(slug: string): BrandTheme | undefined {
  return BRAND_THEMES.find((b) => b.slug === slug)
}

export function getBrandThemeByName(name: string): BrandTheme | undefined {
  return BRAND_THEMES.find((b) => b.name === name)
}
