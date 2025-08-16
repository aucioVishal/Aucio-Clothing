import { type NextRequest, NextResponse } from "next/server"
import { getProductsInCollection, formatShopifyCollection } from "@/lib/shopify"

export async function GET(request: NextRequest, { params }: { params: { handle: string } }) {
  try {
    const collection = await getProductsInCollection(params.handle)

    if (!collection) {
      return NextResponse.json({ error: "Collection not found" }, { status: 404 })
    }

    const formattedCollection = formatShopifyCollection(collection)

    return NextResponse.json(formattedCollection)
  } catch (error) {
    console.error("Error fetching collection:", error)
    return NextResponse.json({ error: "Failed to fetch collection" }, { status: 500 })
  }
}
