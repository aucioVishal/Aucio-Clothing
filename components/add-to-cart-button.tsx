"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { useCart } from "@/contexts/cart-context"

interface CartItem {
  variantId: string
  productId: string
  title: string
  price: number
  compareAtPrice?: number
  image: string
  handle: string
  selectedOptions: {
    name: string
    value: string
  }[]
}

interface AddToCartButtonProps {
  product: CartItem
  quantity?: number
  className?: string
  size?: "sm" | "default" | "lg"
  children?: React.ReactNode
}

export function AddToCartButton({
  product,
  quantity = 1,
  className,
  size = "default",
  children = "Add to Cart",
}: AddToCartButtonProps) {
  const { addItem, toggleCart } = useCart()

  const handleAddToCart = () => {
    addItem({
      ...product,
      quantity,
    })
    toggleCart()
  }

  return (
    <Button className={className} size={size} onClick={handleAddToCart}>
      {children}
    </Button>
  )
}
