"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, Heart, Share2, Truck, RotateCcw, Shield } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import type { ShopifyProduct } from "@/types/shopify"

interface ProductInfoProps {
  product: ShopifyProduct
}

export function ProductInfo({ product }: ProductInfoProps) {
  const [selectedSize, setSelectedSize] = useState("")
  const [selectedColor, setSelectedColor] = useState("")
  const [quantity, setQuantity] = useState(1)
  const { addItem, toggleCart } = useCart()

  const primaryVariant = product.variants[0]
  const price = Number.parseFloat(primaryVariant?.price.amount || "0")
  const compareAtPrice = primaryVariant?.compareAtPrice ? Number.parseFloat(primaryVariant.compareAtPrice.amount) : undefined

  const sizeOptions = product.options?.find((opt: any) => opt.name?.toLowerCase() === "size")?.values || []
  const colorOptions = product.options?.find((opt: any) => opt.name?.toLowerCase() === "color")?.values || []

  const handleAddToCart = () => {
    if (!selectedSize && sizeOptions.length > 0) {
      alert("Please select a size")
      return
    }

    // Create selectedOptions array for the cart
    const selectedOptions = []
    if (selectedSize) {
      selectedOptions.push({ name: "Size", value: selectedSize })
    }
    if (selectedColor) {
      selectedOptions.push({ name: "Color", value: selectedColor })
    }

    addItem({
      variantId: primaryVariant.id,
      productId: product.id,
      title: product.title,
      price,
      compareAtPrice: compareAtPrice || undefined,
      quantity,
      image: product.images[0]?.url || "/placeholder.svg",
      handle: product.handle,
      selectedOptions,
    })

    // Open cart drawer after adding item
    toggleCart()
  }

  return (
    <div className="space-y-8">
      {/* Product Title & Rating */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
            ))}
          </div>
          <span className="text-gray-600">(24 reviews)</span>
        </div>
      </div>

      {/* Price */}
      <div className="flex items-center gap-3">
        <span className="text-3xl font-bold text-gray-900">₹{price.toFixed(2)}</span>
        {compareAtPrice && <span className="text-xl text-gray-500 line-through">₹{compareAtPrice.toFixed(2)}</span>}
      </div>

      {/* Description */}
      {product.description && (
        <div>
          <p className="text-gray-700 leading-relaxed">{product.description}</p>
        </div>
      )}

      {/* Size Selection */}
      {sizeOptions.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Select Size</h3>
          <div className="flex flex-wrap gap-2">
            {sizeOptions.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-4 py-2 border rounded-lg transition-colors ${
                  selectedSize === size
                    ? "border-blue-600 bg-blue-50 text-blue-600"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Selection */}
      {colorOptions.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Select Color</h3>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`px-4 py-2 border rounded-lg transition-colors ${
                  selectedColor === color
                    ? "border-blue-600 bg-blue-50 text-blue-600"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Select Quantity</h3>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
          >
            -
          </button>
          <span className="w-16 text-center font-medium">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50"
          >
            +
          </button>
        </div>
      </div>

      {/* Add to Cart */}
      <div className="space-y-4">
        <Button 
          onClick={handleAddToCart}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
          size="lg"
        >
          Add to Cart
        </Button>
        
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" size="lg">
            <Heart className="h-5 w-5 mr-2" />
            Wishlist
          </Button>
          <Button variant="outline" className="flex-1" size="lg">
            <Share2 className="h-5 w-5 mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t">
        <div className="flex items-center gap-3">
          <Truck className="h-5 w-5 text-blue-600" />
          <div>
            <p className="font-medium text-sm">Free Shipping</p>
            <p className="text-xs text-gray-600">On orders over ₹5000</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <RotateCcw className="h-5 w-5 text-green-600" />
          <div>
            <p className="font-medium text-sm">Easy Returns</p>
            <p className="text-xs text-gray-600">7-day return policy</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-purple-600" />
          <div>
            <p className="font-medium text-sm">Secure Payment</p>
            <p className="text-xs text-gray-600">SSL encrypted checkout</p>
          </div>
        </div>
      </div>
    </div>
  )
}
