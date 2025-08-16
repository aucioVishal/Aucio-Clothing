import { NextResponse } from "next/server"
import { getAllProducts, formatShopifyProduct } from "@/lib/shopify"

export async function GET() {
  try {
    const products = await getAllProducts()

    const formattedProducts = products.map((edge: any) => formatShopifyProduct(edge.node))

    return NextResponse.json(formattedProducts)
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}
