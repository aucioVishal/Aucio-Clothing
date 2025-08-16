import { NextResponse } from "next/server"
import { getProductsInCollection, formatShopifyCollection } from "@/lib/shopify"

export async function GET() {
  try {
    // First, try to get products from a "bestseller" collection
    let collection = await getProductsInCollection("bestseller")
    
    // If bestseller collection doesn't exist, try to get products from "men" collection as fallback
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("Bestseller collection not found, trying men collection as fallback")
      collection = await getProductsInCollection("men")
    }
    
    // If men collection also doesn't exist, try "women" collection
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("Men collection not found, trying women collection as fallback")
      collection = await getProductsInCollection("women")
    }
    
    // If no collection exists, return empty array
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("No collections found, returning empty products array")
      return NextResponse.json({ products: [] })
    }

    // Format the collection using the same function used by collection pages
    const formattedCollection = formatShopifyCollection(collection)
    
    // Return the products in the format expected by the bestseller section
    return NextResponse.json({ 
      products: formattedCollection.products.slice(0, 12) // Limit to 12 products
    })
    
  } catch (error) {
    console.error("Error fetching bestseller:", error)
    
    // Return fallback data if Shopify is not configured
    if (error instanceof Error && error.message.includes("environment variables not configured")) {
      return NextResponse.json({ 
        products: [
          {
            id: "fallback-1",
            handle: "cotton-tee",
            title: "Premium Cotton T-Shirt",
            images: [{ url: "/cotton-tee-back.png", altText: "Premium Cotton T-Shirt" }],
            priceRange: { minVariantPrice: { amount: "2499", currencyCode: "INR" } }
          },
          {
            id: "fallback-2", 
            handle: "denim-jacket",
            title: "Classic Denim Jacket",
            images: [{ url: "/denim-jacket-back.png", altText: "Classic Denim Jacket" }],
            priceRange: { minVariantPrice: { amount: "7499", currencyCode: "INR" } }
          },
          {
            id: "fallback-3",
            handle: "summer-dress", 
            title: "Elegant Summer Dress",
            images: [{ url: "/elegant-summer-dress.png", altText: "Elegant Summer Dress" }],
            priceRange: { minVariantPrice: { amount: "6599", currencyCode: "INR" } }
          },
          {
            id: "fallback-4",
            handle: "casual-blazer",
            title: "Casual Blazer",
            images: [{ url: "/casual-blazer.png", altText: "Casual Blazer" }],
            priceRange: { minVariantPrice: { amount: "10999", currencyCode: "INR" } }
          }
        ]
      })
    }
    
    return NextResponse.json({ error: "Failed to fetch bestsellers", products: [] }, { status: 500 })
  }
}
