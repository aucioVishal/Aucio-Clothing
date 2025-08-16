import { type NextRequest, NextResponse } from "next/server"
import { getProduct, formatShopifyProduct } from "@/lib/shopify"

export async function GET(request: NextRequest, { params }: { params: { handle: string } }) {
  try {
    const product = await getProduct(params.handle)

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const formattedProduct = formatShopifyProduct(product)

    return NextResponse.json(formattedProduct)
  } catch (error) {
    console.error("Error fetching product:", error)
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}
