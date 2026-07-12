import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Hero } from "@/components/hero"
import { ActionBanners } from "@/components/action-banners"
import { StatsSection } from "@/components/stats-section"
import { BrandsSection } from "@/components/brands-section"
import { ResellerFormSection } from "@/components/reseller-form-section"
import { AboutSection } from "@/components/about-section"
import { ContactSection } from "@/components/contact-section"
import { FeaturedProductsSection } from "@/components/featured-products-section"
import { ProductLinesSection } from "@/components/product-lines-section"

export default function RepresentacaoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <StatsSection />
        <BrandsSection />
        <ProductLinesSection />
        <FeaturedProductsSection />
        <ResellerFormSection />
        <AboutSection />
        <ActionBanners />
        <ContactSection />
      </main>
      <Footer />
    </div>
  )
}
