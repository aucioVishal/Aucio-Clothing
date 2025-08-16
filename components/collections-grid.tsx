"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

interface ShopifyCollection {
  id: string
  handle: string
  title: string
  description: string
  image?: {
    url: string
    altText?: string
  }
}

export function CollectionsGrid() {
  const [collections, setCollections] = useState<ShopifyCollection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true)
        const response = await fetch("/api/collections")
        if (!response.ok) {
          throw new Error("Failed to fetch collections")
        }
        const data = await response.json()

        // Filter for men, women, and kid collections and ensure proper order
        const targetCollections = ["men", "women", "kid"]
        const filteredCollections = targetCollections
          .map((handle) => data.collections?.find((col: ShopifyCollection) => col.handle === handle))
          .filter(Boolean)

        setCollections(filteredCollections)
      } catch (err) {
        console.error("Error fetching collections:", err)
        setError("Failed to load collections")
        setCollections([
          {
            id: "1",
            handle: "men",
            title: "Men",
            description: "Timeless Essentials for Every Occasion",
            image: { url: "/stylish-men-fashion.png" },
          },
          {
            id: "2",
            handle: "women",
            title: "Women",
            description: "Chic Styles for Every Woman",
            image: { url: "/elegant-women-fashion.png" },
          },
          {
            id: "3",
            handle: "kid",
            title: "Kids",
            description: "Fun & Fashionable Kidswear",
            image: { url: "/colorful-kids-fashion.png" },
          },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchCollections()
  }, [])

  const handleImageLoad = (imageSrc: string) => {
    setLoadedImages((prev) => new Set(prev).add(imageSrc))
  }

  if (loading) {
    return (
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900">
              Aucio Collections
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
              Explore our newly launched collection
            </p>
          </div>
          <div className="mx-auto mt-12 sm:mt-16 lg:mt-20 max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
              {/* Loading skeleton for large card */}
              <div className="overflow-hidden rounded-lg shadow-lg h-full">
                <div className="aspect-[4/5] lg:aspect-[4/6] bg-gray-200 animate-pulse h-full" />
              </div>
              {/* Loading skeleton for smaller cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 sm:gap-8 h-full">
                <div className="overflow-hidden rounded-lg shadow-lg h-full">
                  <div className="h-full bg-gray-200 animate-pulse" />
                </div>
                <div className="overflow-hidden rounded-lg shadow-lg h-full">
                  <div className="h-full bg-gray-200 animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error && collections.length === 0) {
    return (
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900">
              Aucio Collections
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-red-600 max-w-2xl mx-auto">{error}</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 sm:py-16 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-gray-900">
            Aucio Collections
          </h2>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our newly launched collection
          </p>
        </div>

        <div className="mx-auto mt-12 sm:mt-16 lg:mt-20 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
            {/* Large card on the left */}
            {collections[0] && (
              <Link href={`/collections/${collections[0].handle}`} className="group h-full">
                <div className="overflow-hidden rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] transform h-full">
                  <div className="aspect-[4/5] lg:aspect-[4/6] overflow-hidden relative h-full">
                    {!loadedImages.has(collections[0].image?.url || "") && (
                      <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                    )}
                    <img
                      src={collections[0].image?.url || "/placeholder.svg"}
                      alt={collections[0].image?.altText || collections[0].title}
                      className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-110 ${
                        loadedImages.has(collections[0].image?.url || "") ? "opacity-100" : "opacity-0"
                      }`}
                      onLoad={() => handleImageLoad(collections[0].image?.url || "")}
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
                      <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black mb-2">
                        {collections[0].title}
                      </h3>
                      <p className="text-base sm:text-lg opacity-90">
                        {collections[0].description || "Discover our latest collection"}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Two smaller cards on the right */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 sm:gap-8 h-full">
              {collections.slice(1).map((collection) => (
                <Link key={collection.id} href={`/collections/${collection.handle}`} className="group h-full">
                  <div className="overflow-hidden rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] transform h-full relative">
                    {!loadedImages.has(collection.image?.url || "") && (
                      <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                    )}
                    <img
                      src={collection.image?.url || "/placeholder.svg"}
                      alt={collection.image?.altText || collection.title}
                      className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-110 ${
                        loadedImages.has(collection.image?.url || "") ? "opacity-100" : "opacity-0"
                      }`}
                      onLoad={() => handleImageLoad(collection.image?.url || "")}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
                      <h3 className="font-serif text-xl sm:text-2xl font-black mb-1">{collection.title}</h3>
                      <p className="text-sm sm:text-base opacity-90">
                        {collection.description || "Explore this collection"}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
