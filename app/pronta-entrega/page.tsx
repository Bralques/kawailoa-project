import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { StoreHero } from "@/components/store/store-hero"
import { StoreCategories } from "@/components/store/store-categories"
import { StoreFeatured } from "@/components/store/store-featured"
import { StoreBrands } from "@/components/store/store-brands"
import { StorePromoBanner } from "@/components/store/store-promo-banner"

export default function StoreHomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <StoreHero />
        <StoreCategories />
        <StoreFeatured />
        <StoreBrands />
        <StorePromoBanner />
      </main>
      <Footer />
    </div>
  )
}
