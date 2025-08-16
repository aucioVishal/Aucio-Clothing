"use client"

import { useEffect, useState } from "react"
import { Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LoadingSkeleton } from "@/components/loading-skeleton"

interface ProductReviewsProps {
  productId: string
  productHandle: string
}

interface Review {
  id: string
  author: string
  rating: number
  date: string
  title: string
  content: string
  helpful: number
}

export function ProductReviews({ productId, productHandle }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [reviewCount, setReviewCount] = useState(0)

  useEffect(() => {
    async function fetchReviews() {
      try {
        // For now, show empty state since Shopify doesn't have built-in reviews
        setReviews([])
        setRating(0)
        setReviewCount(0)
      } catch (err) {
        console.error("Failed to fetch reviews:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchReviews()
  }, [productId, productHandle])

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="border-t pt-8">
          <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
          <LoadingSkeleton className="h-32 mb-6" />
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <LoadingSkeleton key={i} className="h-40" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="border-t pt-8">
        <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>

        <div className="text-center py-12">
          <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
          <p className="text-gray-600 mb-6">Be the first to review this product!</p>
          <Button variant="outline">Write a Review</Button>
        </div>
      </div>
    </section>
  )
}
