import { NextResponse } from "next/server"
import { getProductsInCollection, formatShopifyCollection } from "@/lib/shopify"

export async function GET() {
  try {
    // First, try to get products from a "Featured" collection
    let collection = await getProductsInCollection("Featured")
    
    // If Featured collection doesn't exist, try to get products from "bestseller" collection as fallback
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("Featured collection not found, trying bestseller collection as fallback")
      collection = await getProductsInCollection("bestseller")
    }
    
    // If bestseller collection also doesn't exist, try "men" collection
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("Bestseller collection not found, trying men collection as fallback")
      collection = await getProductsInCollection("men")
    }
    
    // If no collection exists, return empty array
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("No collections found, returning empty products array")
      return NextResponse.json({ products: [] })
    }

    // Format the collection using the same function used by collection pages
    const formattedCollection = formatShopifyCollection(collection)
    
    // Return the products in the format expected by the featured products section
    return NextResponse.json({ 
      products: formattedCollection.products.slice(0, 4) // Limit to 4 products
    })
    
  } catch (error) {
    console.error("Error fetching featured products:", error)
    
    // Return fallback data if Shopify is not configured
    if (error instanceof Error && error.message.includes("environment variables not configured")) {
      return NextResponse.json({ 
        products: [
          {
            id: "fallback-1",
            handle: "cotton-tee",
            title: "Premium Cotton T-Shirt",
            images: [{ url: "/cotton-tee-back.png", altText: "Premium Cotton T-Shirt" }],
            variants: [{
              id: "variant-1",
              title: "Default",
              price: { amount: "2499", currencyCode: "INR" },
              compareAtPrice: null,
              selectedOptions: []
            }]
          },
          {
            id: "fallback-2", 
            handle: "denim-jacket",
            title: "Classic Denim Jacket",
            images: [{ url: "/denim-jacket-back.png", altText: "Classic Denim Jacket" }],
            variants: [{
              id: "variant-2",
              title: "Default",
              price: { amount: "7499", currencyCode: "INR" },
              compareAtPrice: null,
              selectedOptions: []
            }]
          },
          {
            id: "fallback-3",
            handle: "summer-dress", 
            title: "Elegant Summer Dress",
            images: [{ url: "/elegant-summer-dress.png", altText: "Elegant Summer Dress" }],
            variants: [{
              id: "variant-3",
              title: "Default",
              price: { amount: "6599", currencyCode: "INR" },
              compareAtPrice: null,
              selectedOptions: []
            }]
          },
          {
            id: "fallback-4",
            handle: "casual-blazer",
            title: "Casual Blazer",
            images: [{ url: "/casual-blazer.png", altText: "Casual Blazer" }],
            variants: [{
              id: "variant-4",
              title: "Default",
              price: { amount: "10999", currencyCode: "INR" },
              compareAtPrice: null,
              selectedOptions: []
            }]
          }
        ]
      })
    }
    
    return NextResponse.json({ error: "Failed to fetch featured products", products: [] }, { status: 500 })
  }
}
