"use client"

import type React from "react"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/contexts/cart-context"
import type { ShopifyProduct } from "@/types/shopify"

interface ProductGridProps {
  products: ShopifyProduct[]
}

export function ProductGrid({ products }: ProductGridProps) {
  const { addItem, toggleCart } = useCart()

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
        <p className="text-gray-600">Try adjusting your filters to see more results.</p>
      </div>
    )
  }

  const handleQuickAdd = (e: React.MouseEvent, product: ShopifyProduct) => {
    e.preventDefault()

    const primaryVariant = product.variants[0]
    const price = Number.parseFloat(primaryVariant?.price.amount || "0")
    const compareAtPrice = primaryVariant?.compareAtPrice
      ? Number.parseFloat(primaryVariant.compareAtPrice.amount)
      : null

    addItem({
      variantId: primaryVariant.id,
      productId: product.id,
      title: product.title,
      price,
      compareAtPrice: compareAtPrice || undefined,
      quantity: 1,
      image: product.images[0]?.url || "/placeholder.svg",
      handle: product.handle,
      selectedOptions: primaryVariant.selectedOptions,
    })

    toggleCart()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-600">
          Showing {products.length} product{products.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, index) => {
          const primaryVariant = product.variants[0]
          const price = Number.parseFloat(primaryVariant?.price.amount || "0")
          const compareAtPrice = primaryVariant?.compareAtPrice
            ? Number.parseFloat(primaryVariant.compareAtPrice.amount)
            : null
          const isOnSale = compareAtPrice && compareAtPrice > price
          const primaryImage = product.images[0]?.url || "/placeholder.svg"

          // Extract available sizes from variants
          const sizes = [
            ...new Set(
              product.variants
                .flatMap((variant) => variant.selectedOptions)
                .filter((option) => option.name?.toLowerCase() === "size")
                .map((option) => option.value),
            ),
          ]

          return (
            <Link key={`${product.id || product.handle || `product-${index}`}-${index}`} href={`/products/${product.handle}`}>
              <Card className="group overflow-hidden border-0 shadow-md transition-all duration-300 hover:shadow-lg">
                <CardContent className="p-0">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={primaryImage || "/placeholder.svg"}
                      alt={product.title}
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
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg font-bold text-gray-900">₹{price.toFixed(2)}</span>
                      {compareAtPrice && (
                        <span className="text-sm text-gray-500 line-through">₹{compareAtPrice.toFixed(2)}</span>
                      )}
                    </div>
                    {sizes.length > 0 && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs text-gray-500">Sizes:</span>
                        <span className="text-xs text-gray-700">{sizes.join(", ")}</span>
                      </div>
                    )}
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700 transition-colors"
                      size="sm"
                      onClick={(e) => handleQuickAdd(e, product)}
                    >
                      Add to Cart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
