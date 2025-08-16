export interface ShopifyImage {
  id: string
  url: string
  altText: string
  width: number
  height: number
}

export interface ShopifyProductVariant {
  id: string
  title: string
  price: {
    amount: string
    currencyCode: string
  }
  compareAtPrice?: {
    amount: string
    currencyCode: string
  }
  selectedOptions: {
    name: string
    value: string
  }[]
  image?: ShopifyImage
}

export interface ShopifyProduct {
  id: string
  title: string
  handle: string
  description: string
  images: ShopifyImage[]
  variants: ShopifyProductVariant[]
  options?: {
    id: string
    name: string
    values: string[]
  }[]
}

export interface ShopifyCollection {
  id: string
  title: string
  description: string
  image?: ShopifyImage
  products: ShopifyProduct[]
}

export interface CartLineItem {
  variantId: string
  quantity: number
}

export interface ShopifyCheckout {
  id: string
  webUrl: string
  lineItems: {
    edges: {
      node: {
        id: string
        title: string
        quantity: number
      }
    }[]
  }
}
