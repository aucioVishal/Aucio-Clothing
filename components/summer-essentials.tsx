"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { LoadingSkeleton } from "@/components/loading-skeleton"
import type { ShopifyProduct } from "@/types/shopify"

export function SummerEssentials() {
  const [products, setProducts] = useState<ShopifyProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSummerEssentials = async () => {
      try {
        console.log("=== Summer Essentials Component Debug ===")
        console.log("Fetching summer essentials from /api/summer-collection")
        
        const response = await fetch("/api/summer-collection", {
          cache: 'no-store'
        })
        
        console.log("Response status:", response.status)
        console.log("Response ok:", response.ok)
        
        if (!response.ok) {
          const errorText = await response.text()
          console.error("Response error text:", errorText)
          throw new Error(`Failed to fetch summer essentials: ${response.status} ${errorText}`)
        }
        
        const data = await response.json()
        console.log("Summer essentials API response:", data)
        
        if (data.error) {
          console.error("API returned error:", data.error)
          throw new Error(data.error)
        }
        
        console.log("Setting products:", data.products?.length || 0)
        if (data.products && data.products.length > 0) {
          console.log("Product titles:", data.products.map((p: any) => p.title))
        }
        setProducts(data.products || [])
        console.log("=== End Summer Essentials Debug ===")
        
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load Summer Collection products")
      } finally {
        setLoading(false)
      }
    }

    fetchSummerEssentials()
  }, [])

  if (loading) {
    return (
      <section className="py-12 sm:py-16 lg:py-24 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-12">
            <LoadingSkeleton className="h-8 w-64 mx-auto mb-4" />
            <LoadingSkeleton className="h-4 w-96 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3].map((i) => (
              <LoadingSkeleton key={i} className="h-80 rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error || products.length === 0) {
    return (
      <section className="py-12 sm:py-16 lg:py-24 bg-slate-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 mb-4">
              Summer Essentials
            </h2>
            <p className="text-base sm:text-lg text-gray-600 font-sans mb-8">
              {error || "No summer products available at the moment."}
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 sm:py-16 lg:py-24 bg-slate-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-12">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 mb-4">
            Summer Essentials
          </h2>
          <p className="text-base sm:text-lg text-gray-600 font-sans">
            Beat the heat with our curated summer collection for the whole family
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {products.slice(0, 3).map((product, index) => {
            const primaryVariant = product.variants[0]
            const primaryImage = product.images[0]
            const price = Number.parseFloat(primaryVariant?.price.amount || "0")
            const compareAtPrice = primaryVariant?.compareAtPrice
              ? Number.parseFloat(primaryVariant.compareAtPrice.amount)
              : null
            const isOnSale = compareAtPrice && compareAtPrice > price

            return (
              <Link key={`${product.id || product.handle || `product-${index}`}-${index}`} href={`/products/${product.handle}`} className="group block">
                <div className="relative overflow-hidden rounded-lg bg-white shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] transform">
                  <div className="aspect-[4/5] relative">
                    <Image
                      src={primaryImage?.url || "/placeholder.svg"}
                      alt={primaryImage?.altText || product.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 33vw"
                    />
                    {isOnSale && (
                      <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                        Sale
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="font-serif text-xl sm:text-2xl font-bold mb-2">{product.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg text-white">
                          ₹{price.toFixed(2)}
                        </span>
                        {compareAtPrice && (
                          <span className="text-sm text-gray-300 line-through">
                            ₹{compareAtPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button asChild variant="outline" size="lg">
            <Link href="/collections/gift">View All Summer Collection</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
