import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CollectionHeader } from "@/components/collection-header"
import { ProductGrid } from "@/components/product-grid"
import { CollectionFilters } from "@/components/collection-filters"
import { getProductsInCollection, formatShopifyCollection } from "@/lib/shopify"

const collections = {
  men: "men",
  women: "women",
  kid: "kid",
  MEN: "MEN",
  WOMEN: "WOMEN",
  KID: "KID",
  sale: "sale",
  bestseller: "bestseller",
  featured: "Featured",
  "gift": "GIFT",
}

interface CollectionPageProps {
  params: {
    collection: string
  }
  searchParams: {
    sort?: string
    size?: string
    color?: string
    price?: string
  }
}

export default async function CollectionPage({ params, searchParams }: CollectionPageProps) {
  const { collection } = await params

  if (!collections[collection as keyof typeof collections]) {
    notFound()
  }

  let collectionData
  try {
    let shopifyCollection = await getProductsInCollection(collection)
    
    // Special handling for bestseller collection - use fallback if it doesn't exist
    if (collection === "bestseller" && (!shopifyCollection || !shopifyCollection.products || shopifyCollection.products.edges.length === 0)) {
      console.log("Bestseller collection not found, trying men collection as fallback")
      shopifyCollection = await getProductsInCollection("men")
    }
    
    // Special handling for featured collection - use fallback if it doesn't exist
    if (collection === "featured" && (!shopifyCollection || !shopifyCollection.products || shopifyCollection.products.edges.length === 0)) {
      console.log("Featured collection not found, trying bestseller collection as fallback")
      shopifyCollection = await getProductsInCollection("bestseller")
    }
    
    // Special handling for gift collection - use fallback if it doesn't exist
    if (collection === "gift" && (!shopifyCollection || !shopifyCollection.products || shopifyCollection.products.edges.length === 0)) {
      console.log("GIFT collection not found, trying bestseller collection as fallback")
      shopifyCollection = await getProductsInCollection("bestseller")
    }
    
    if (!shopifyCollection) {
      notFound()
    }
    collectionData = formatShopifyCollection(shopifyCollection)
  } catch (error) {
    console.error("Error fetching collection:", error)
    notFound()
  }

  let filteredProducts = collectionData.products

  // Get searchParams values (they are already resolved in Next.js 15)
  const sizeFilter = searchParams.size
  const colorFilter = searchParams.color
  const sortFilter = searchParams.sort

  // Apply filters
  if (sizeFilter) {
    filteredProducts = filteredProducts.filter((product: any) =>
      product.variants.some((variant: any) =>
        variant.selectedOptions.some(
          (option: any) => option.name?.toLowerCase() === "size" && option.value === sizeFilter,
        ),
      ),
    )
  }

  if (colorFilter) {
    filteredProducts = filteredProducts.filter((product: any) =>
      product.variants.some((variant: any) =>
        variant.selectedOptions.some(
          (option: any) =>
            option.name?.toLowerCase() === "color" &&
            option.value?.toLowerCase().includes(colorFilter.toLowerCase()),
        ),
      ),
    )
  }

  // Apply sorting
  if (sortFilter) {
    switch (sortFilter) {
      case "price-low":
        filteredProducts.sort((a: any, b: any) => {
          const aPrice = Number.parseFloat(a.variants[0]?.price.amount || "0")
          const bPrice = Number.parseFloat(b.variants[0]?.price.amount || "0")
          return aPrice - bPrice
        })
        break
      case "price-high":
        filteredProducts.sort((a: any, b: any) => {
          const aPrice = Number.parseFloat(a.variants[0]?.price.amount || "0")
          const bPrice = Number.parseFloat(b.variants[0]?.price.amount || "0")
          return bPrice - aPrice
        })
        break
      case "name":
        filteredProducts.sort((a: any, b: any) => a.title.localeCompare(b.title))
        break
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <CollectionHeader
          title={collectionData.title}
          description={collectionData.description}
          image={collectionData.image?.url || "/placeholder.svg"}
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-64">
              <CollectionFilters collection={collection} />
            </aside>
            <div className="flex-1">
              <ProductGrid products={filteredProducts} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export function generateStaticParams() {
  return [
    { collection: "men" }, 
    { collection: "women" }, 
    { collection: "kid" }, 
    { collection: "MEN" }, 
    { collection: "WOMEN" }, 
    { collection: "KID" }, 
    { collection: "sale" }, 
    { collection: "bestseller" }, 
    { collection: "featured" }, 
    { collection: "gift" }
  ]
}
