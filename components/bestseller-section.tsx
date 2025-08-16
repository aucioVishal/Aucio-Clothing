"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { LoadingSkeleton } from "@/components/loading-skeleton"

interface BestsellerProduct {
  id: string
  handle: string
  title: string
  description: string
  images: Array<{
    id: string
    url: string
    altText: string | null
    width: number
    height: number
  }>
  variants: Array<{
    id: string
    title: string
    price: {
      amount: string
      currencyCode: string
    }
    compareAtPrice?: {
      amount: string
      currencyCode: string
    } | null
    selectedOptions: Array<{
      name: string
      value: string
    }>
    image?: {
      id: string
      url: string
      altText: string | null
      width: number
      height: number
    }
  }>
}

export function BestsellerSection() {
  const [products, setProducts] = useState<BestsellerProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    async function fetchBestsellers() {
      try {
        const response = await fetch("/api/bestsellers")
        if (!response.ok) {
          throw new Error("Failed to fetch bestsellers")
        }
        const data = await response.json()
        setProducts(data.products || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load bestsellers")
        console.error("Error fetching bestsellers:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchBestsellers()
  }, [])

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, products.length - 3))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, products.length - 3)) % Math.max(1, products.length - 3))
  }

  if (loading) {
    return (
      <section className="py-12 sm:py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <LoadingSkeleton className="h-8 w-48 mx-auto mb-4" />
            <LoadingSkeleton className="h-4 w-64 mx-auto" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-4">
                <LoadingSkeleton className="aspect-square w-full" />
                <LoadingSkeleton className="h-4 w-3/4" />
                <LoadingSkeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error || products.length === 0) {
    return (
      <section className="py-12 sm:py-16 lg:py-8 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 mb-4">
              Bestsellers
            </h2>
            <p className="text-gray-600 mb-8">{error || "No bestseller products available at the moment."}</p>
          </div>
        </div>
      </section>
    )
  }

  const formatPrice = (amount: string, currencyCode: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
    }).format(Number.parseFloat(amount))
  }

  return (
    <section className="py-12 sm:py-16 lg:py-8 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900 mb-4">
            Bestsellers
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover our most popular items loved by customers worldwide
          </p>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Navigation Buttons */}
          {products.length > 4 && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-gray-50 -ml-4"
                onClick={prevSlide}
                aria-label="Previous products"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-gray-50 -mr-4"
                onClick={nextSlide}
                aria-label="Next products"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Products Grid */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-300 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * (100 / 4)}%)` }}
            >
              {products.map((product, index) => {
                const primaryVariant = product.variants[0]
                const primaryImage = product.images[0]
                const price = Number.parseFloat(primaryVariant?.price.amount || "0")
                const compareAtPrice = primaryVariant?.compareAtPrice
                  ? Number.parseFloat(primaryVariant.compareAtPrice.amount)
                  : null
                const isOnSale = compareAtPrice && compareAtPrice > price

                return (
                  <div key={`${product.id || product.handle || `product-${index}`}-${index}`} className="w-1/4 flex-shrink-0 px-3">
                    <Link href={`/products/${product.handle}`} className="group block">
                      <div className="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105">
                        {/* Product Image */}
                        <div className="aspect-square relative overflow-hidden">
                          <Image
                            src={primaryImage?.url || "/placeholder.svg?height=400&width=400"}
                            alt={primaryImage?.altText || product.title}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-110"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          />
                          {isOnSale && (
                            <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded">
                              Sale
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {product.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-lg text-gray-900">
                              ₹{price.toFixed(2)}
                            </span>
                            {compareAtPrice && (
                              <span className="text-sm text-gray-500 line-through">
                                ₹{compareAtPrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Dots Indicator */}
          {products.length > 4 && (
            <div className="flex justify-center mt-8 gap-2">
              {[...Array(Math.max(1, products.length - 3))].map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentIndex ? "bg-blue-600" : "bg-gray-300"
                  }`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Button asChild variant="outline" size="lg">
            <Link href="/collections/bestseller">View All Bestsellers</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
