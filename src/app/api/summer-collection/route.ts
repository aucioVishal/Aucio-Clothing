import { NextResponse } from "next/server"
import { getProductsInCollection, formatShopifyCollection } from "@/lib/shopify"

export async function GET() {
  try {
    console.log("=== Summer Collection API Debug ===")
    
    // Check if Shopify environment variables are configured
    if (!process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
      console.log("Shopify environment variables not configured")
      return NextResponse.json({ 
        error: "Shopify not configured",
        products: [] 
      })
    }
    
    console.log("Shopify environment variables are configured")
    console.log("Store domain:", process.env.SHOPIFY_STORE_DOMAIN)
    
    // Try to get products from the "GIFT" collection - this should match exactly with your Shopify collection name
    console.log("Attempting to fetch from 'GIFT' collection...")
    let collection = await getProductsInCollection("GIFT")
    
    // Debug: Log what we got back
    console.log("Collection response:", collection ? "Found" : "Not found")
    if (collection) {
      console.log("Collection has products:", collection.products ? "Yes" : "No")
      if (collection.products) {
        console.log("Number of products:", collection.products.edges.length)
      }
    }
    
    // If GIFT collection is not found, try alternative names
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("'GIFT' collection not found, trying 'gift' (lowercase)...")
      collection = await getProductsInCollection("gift")
      
      if (collection && collection.products && collection.products.edges.length > 0) {
        console.log(`Successfully found 'gift' collection with ${collection.products.edges.length} products`)
      }
    }
    
    // If still not found, try 'Gifts' (plural)
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("'gift' collection not found, trying 'Gifts' (plural)...")
      collection = await getProductsInCollection("Gifts")
      
      if (collection && collection.products && collection.products.edges.length > 0) {
        console.log(`Successfully found 'Gifts' collection with ${collection.products.edges.length} products`)
      }
    }
    
    // If still not found, try 'gifts' (lowercase plural)
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("'Gifts' collection not found, trying 'gifts' (lowercase plural)...")
      collection = await getProductsInCollection("gifts")
      
      if (collection && collection.products && collection.products.edges.length > 0) {
        console.log(`Successfully found 'gifts' collection with ${collection.products.edges.length} products`)
      }
    }
    
    // If no shirt collection is found, return empty array
    if (!collection || !collection.products || collection.products.edges.length === 0) {
      console.log("No shirt collection found in Shopify. Please check the exact collection name.")
      console.log("=== End Debug ===")
      return NextResponse.json({ 
        error: "No shirt collection found",
        products: [] 
      })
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
    
    console.log(`Summer collection API: Returning ${formattedCollection.products.length} products from collection`)
    console.log("=== End Debug ===")
    
    // Return the products in the format expected by the summer essentials section
    return NextResponse.json({ 
      products: formattedCollection.products.slice(0, 6) // Limit to 6 products
    })
    
  } catch (error) {
    console.error("Error fetching summer collection products:", error)
    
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
    
    return NextResponse.json({ error: "Failed to fetch summer collection products", products: [] }, { status: 500 })
  }
}
