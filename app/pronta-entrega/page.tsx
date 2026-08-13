import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { StoreHero } from "@/components/store/store-hero"
import { StorePerks } from "@/components/store/store-perks"
import { StoreCategories } from "@/components/store/store-categories"
import { StoreFeatured } from "@/components/store/store-featured"
import { StoreNewArrivals } from "@/components/store/store-new-arrivals"
import { StoreLifestyleBanner } from "@/components/store/store-lifestyle-banner"
import { StoreBrands } from "@/components/store/store-brands"
import { StoreSportsTeaser } from "@/components/store/store-sports-teaser"
import { StoreManifesto } from "@/components/store/store-manifesto"
import { StoreNewsletter } from "@/components/store/store-newsletter"

export default function StoreHomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <StoreHero />
        <StorePerks />
        <StoreCategories />
        <StoreFeatured />
        <StoreNewArrivals />
        <StoreLifestyleBanner />
        <StoreBrands />
        <StoreSportsTeaser />
        <StoreManifesto />
        <StoreNewsletter />
      </main>
      <Footer />
    </div>
  )
}
