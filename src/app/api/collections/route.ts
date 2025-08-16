import { NextResponse } from "next/server"
import { getProductsInCollection, formatShopifyCollection } from "@/lib/shopify"

export async function GET() {
  try {
    // Define the collections we want to fetch
    const collectionHandles = ["men", "women", "kid"]

    // Fetch all collections in parallel
    const collectionsPromises = collectionHandles.map(async (handle) => {
      try {
        console.log(`Fetching collection: ${handle}`)
        const collection = await getProductsInCollection(handle)
        console.log(`Collection ${handle} response:`, {
          hasCollection: !!collection,
          hasProducts: !!collection?.products,
          productsCount: collection?.products?.edges?.length || 0
        })
        
        if (collection) {
          return formatShopifyCollection(collection)
        }
        return null
      } catch (error) {
        console.error(`Error fetching collection ${handle}:`, error)
        return null
      }
    })

    const collections = await Promise.all(collectionsPromises)

    // Filter out null results and ensure we have valid collections
    const validCollections = collections.filter(Boolean)

    return NextResponse.json({
      collections: validCollections,
      success: true,
    })
  } catch (error) {
    console.error("Error fetching collections:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch collections",
        collections: [],
        success: false,
      },
      { status: 500 },
    )
  }
}
