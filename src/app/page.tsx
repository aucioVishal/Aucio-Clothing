import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { CollectionsGrid } from "@/components/collections-grid"
import { BestsellerSection } from "@/components/bestseller-section"
import { SummerEssentials } from "@/components/summer-essentials" // Added summer essentials import
import { FeaturedProducts } from "@/components/featured-products"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <CollectionsGrid />
        <BestsellerSection />
        <SummerEssentials /> {/* Added summer essentials section */}
        <FeaturedProducts />
      </main>
      <Footer />
    </div>
  )
}
