"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LoadingSkeleton } from "@/components/loading-skeleton"
import type { ShopifyProduct } from "@/types/shopify"

interface RelatedProductsProps {
  productHandle: string
  productId: string
}

export function RelatedProducts({ productHandle, productId }: RelatedProductsProps) {
  const [products, setProducts] = useState<ShopifyProduct[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchRelatedProducts() {
      try {
        const response = await fetch(`/api/products?limit=4&exclude=${productId}`)
        if (!response.ok) throw new Error("Failed to fetch products")
        const data = await response.json()
        setProducts(data.products || [])
      } catch (err) {
        console.error("Failed to fetch related products:", err)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchRelatedProducts()
  }, [productHandle, productId])

  if (loading) {
    return (
      <section className="border-t pt-16">
        <h2 className="font-serif text-2xl font-bold text-gray-900 mb-8">You Might Also Like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <LoadingSkeleton key={i} className="h-80" />
          ))}
        </div>
      </section>
    )
  }

  if (products.length === 0) {
    return null
  }

  return (
    <section className="border-t pt-16">
      <h2 className="font-serif text-2xl font-bold text-gray-900 mb-8">You Might Also Like</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product, index) => {
          const firstVariant = product.variants?.[0]
          const image = product.images?.[0]
          const isOnSale = firstVariant?.compareAtPrice && firstVariant.compareAtPrice > firstVariant.price

          return (
            <Link key={`${product.id || product.handle || `product-${index}`}-${index}`} href={`/products/${product.handle}`}>
              <Card className="group overflow-hidden border-0 shadow-md transition-all duration-300 hover:shadow-lg">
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
                    <h3 className="font-medium text-gray-900 mb-2">{product.title}</h3>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg font-bold text-gray-900">
                        ₹{Number.parseFloat(firstVariant?.price?.amount || "0").toFixed(2)}
                      </span>
                      {firstVariant?.compareAtPrice && (
                        <span className="text-sm text-gray-500 line-through">
                          ₹{Number.parseFloat(firstVariant.compareAtPrice.amount).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700 transition-colors"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault()
                        // TODO: Add quick add to cart functionality
                      }}
                    >
                      Quick Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
