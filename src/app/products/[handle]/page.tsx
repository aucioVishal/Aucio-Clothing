import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductImageGallery } from "@/components/product-image-gallery"
import { ProductInfo } from "@/components/product-info"
import { RelatedProducts } from "@/components/related-products"
import { ProductReviews } from "@/components/product-reviews"
import { getProduct } from "@/lib/shopify"

interface ProductPageProps {
  params: Promise<{ handle: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params

  let product
  try {
    product = await getProduct(handle)
  } catch (error) {
    console.error("Error fetching product:", error)
    notFound()
  }

  if (!product) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            <ProductImageGallery
              images={product.images?.map((img: any) => img.url) || []}
              productName={product.title}
            />
            <ProductInfo product={product} />
          </div>

          {/* Product Description */}
          <div className="mb-16">
            <div className="max-w-4xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Product Description</h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-700 leading-relaxed">
                  {product.description || "No description available for this product."}
                </p>
              </div>
            </div>
          </div>

          {/* Size Guide */}
          {product.options?.some((opt: any) => opt.name?.toLowerCase() === 'size') && (
            <div className="mb-16">
              <div className="max-w-4xl">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Size Guide</h2>
                <div className="bg-gray-50 rounded-lg p-6">
                  <p className="text-gray-700 mb-4">
                    To find your perfect fit, measure your waist and hips with a flexible tape measure.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">How to Measure</h3>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li>• <strong>Waist:</strong> Measure around your natural waistline</li>
                        <li>• <strong>Hips:</strong> Measure around the fullest part of your hips</li>
                        <li>• <strong>Inseam:</strong> Measure from crotch to desired length</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">Size Chart</h3>
                      <div className="text-sm text-gray-600">
                        <p>Please refer to the size options available above for this specific product.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Shipping & Returns */}
          <div className="mb-16">
            <div className="max-w-4xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Shipping & Returns</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Shipping</h3>
                  <p className="text-gray-700">
                    Orders are typically delivered within 5-7 working days. Free shipping on orders over ₹5000.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Returns</h3>
                  <p className="text-gray-700">
                    Easy 7-day return policy. No questions asked if the item is in original condition.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Fabric & Care */}
          <div className="mb-16">
            <div className="max-w-4xl">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Fabric & Care</h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Material</h3>
                    <p className="text-gray-700">
                      High-quality materials selected for comfort and durability.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Care Instructions</h3>
                    <ul className="space-y-1 text-sm text-gray-600">
                      <li>• Machine wash cold</li>
                      <li>• Tumble dry low</li>
                      <li>• Do not bleach</li>
                      <li>• Iron on low if needed</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ProductReviews productId={product.id} productHandle={product.handle} />

          <RelatedProducts 
            productHandle={product.handle} 
            productId={product.id} 
          />
        </div>
      </main>
      <Footer />
    </div>
  )
}
