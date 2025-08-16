import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CollectionsGrid } from "@/components/collections-grid"

export default function CollectionsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <section className="py-16 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h1 className="font-serif text-4xl font-black tracking-tight text-gray-900 sm:text-5xl">
                All Collections
              </h1>
              <p className="mt-4 text-lg text-gray-600">
                Explore our complete range of premium fashion for the whole family
              </p>
            </div>
            <CollectionsGrid />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
