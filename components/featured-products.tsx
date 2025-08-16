"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { LoadingSkeleton } from "@/components/loading-skeleton"
import type { ShopifyProduct } from "@/types/shopify"

export function FeaturedProducts() {
  const [products, setProducts] = useState<ShopifyProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchFeaturedProducts() {
      try {
        const response = await fetch("/api/featured")
        if (!response.ok) throw new Error("Failed to fetch featured products")
        const data = await response.json()
        setProducts(data.products || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load featured products")
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedProducts()
  }, [])

  if (loading) {
    return (
      <section className="bg-gray-50 pt-8 sm:pt-12 pb-16 sm:pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">Featured Items</h2>
            <p className="mt-4 text-lg text-gray-600">Discover our bestsellers and new arrivals</p>
          </div>
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 sm:mt-20 sm:grid-cols-2 lg:mx-0 lg:max-w-none lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <LoadingSkeleton key={`loading-skeleton-${i}`} className="h-96" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="bg-gray-50 pt-8 sm:pt-12 pb-16 sm:pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">Featured Items</h2>
            <p className="mt-4 text-lg text-red-600">Unable to load featured products. Please try again later.</p>
          </div>
        </div>
      </section>
    )
  }

  if (products.length === 0) {
    return (
      <section className="bg-gray-50 pt-8 sm:pt-12 pb-16 sm:pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">Featured Items</h2>
            <p className="mt-4 text-lg text-gray-600">No featured products available at the moment.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-gray-50 pt-8 sm:pt-12 pb-16 sm:pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">Featured Items</h2>
          <p className="mt-4 text-lg text-gray-600">Discover our bestsellers and new arrivals</p>
        </div>

        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 sm:mt-20 sm:grid-cols-2 lg:mx-0 lg:max-w-none lg:grid-cols-4">
          {products.map((product, index) => {
            const firstVariant = product.variants?.[0]
            const image = product.images?.[0]
            const isOnSale = firstVariant?.compareAtPrice && firstVariant.compareAtPrice > firstVariant.price

            return (
              <Card
                key={`${product.id || product.handle || `product-${index}`}-${index}`}
                className="group overflow-hidden border-0 shadow-md transition-all duration-300 hover:shadow-lg"
              >
                <CardContent className="p-0">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={image?.url || "/placeholder.svg?height=400&width=400&query=product"}
                      alt={image?.altText || product.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {isOnSale && (
                      <Badge variant="destructive" className="absolute top-2 left-2">
                        Sale
                      </Badge>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900">{product.title}</h3>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
                        ₹{Number.parseFloat(firstVariant?.price?.amount || "0").toFixed(2)}
                      </span>
                      {firstVariant?.compareAtPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          ₹{Number.parseFloat(firstVariant.compareAtPrice.amount).toFixed(2)}
                        </span>
                      )}
                    </div>
                    {firstVariant && (
                      <AddToCartButton
                        product={{
                          variantId: firstVariant.id,
                          productId: product.id,
                          title: product.title,
                          price: Number.parseFloat(firstVariant.price.amount),
                          compareAtPrice: firstVariant.compareAtPrice ? Number.parseFloat(firstVariant.compareAtPrice.amount) : undefined,
                          image: image?.url,
                          handle: product.handle,
                          selectedOptions: firstVariant.selectedOptions || [],
                        }}
                        className="mt-3 w-full bg-blue-600 hover:bg-blue-700 transition-colors"
                        size="sm"
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button asChild variant="outline" size="lg">
            <Link href="/collections/featured">View All Featured</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
