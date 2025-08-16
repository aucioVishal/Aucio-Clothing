const domain = process.env.SHOPIFY_STORE_DOMAIN
const storefrontAccessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN

async function ShopifyData(query: string) {
  // Check if environment variables are set
  if (!domain || !storefrontAccessToken) {
    throw new Error("Shopify environment variables not configured. Please set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN in your .env.local file.")
  }

  const URL = `https://${domain}/api/2023-07/graphql.json`

  const options = {
    endpoint: URL,
    method: "POST",
    headers: {
      "X-Shopify-Storefront-Access-Token": storefrontAccessToken,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  }

  try {
    const data = await fetch(URL, options).then((response) => {
      if (!response.ok) {
        throw new Error(`Shopify API error: ${response.status} ${response.statusText}`)
      }
      return response.json()
    })

    return data
  } catch (error) {
    console.error("Shopify API error:", error)
    throw new Error("Failed to fetch data from Shopify")
  }
}

export { ShopifyData }

export async function getProductsInCollection(handle: string) {
  const query = `
    {
      collectionByHandle(handle: "${handle}") {
        id
        handle
        title
        description
        image {
          id
          url
          altText
          width
          height
        }
        products(first: 25) {
          edges {
            node {
              id
              title
              handle
              description
              images(first: 5) {
                edges {
                  node {
                    id
                    url
                    altText
                    width
                    height
                  }
                }
              }
              variants(first: 25) {
                edges {
                  node {
                    id
                    title
                    price {
                      amount
                      currencyCode
                    }
                    compareAtPrice {
                      amount
                      currencyCode
                    }
                    selectedOptions {
                      name
                      value
                    }
                    image {
                      id
                      url
                      altText
                      width
                      height
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `

  const response = await ShopifyData(query)
  const collection = response.data.collectionByHandle ? response.data.collectionByHandle : []
  
  // Debug: Log the collection structure
  console.log(`getProductsInCollection(${handle}):`, {
    hasCollection: !!collection,
    hasProducts: !!collection?.products,
    productsCount: collection?.products?.edges?.length || 0,
    collectionKeys: collection ? Object.keys(collection) : []
  })

  return collection
}

export async function getAllProducts() {
  const query = `{
    products(first: 25) {
      edges {
        node {
          id
          title
          handle
          description
          images(first: 5) {
            edges {
              node {
                id
                url
                altText
                width
                height
              }
            }
          }
          variants(first: 25) {
            edges {
              node {
                id
                title
                price {
                  amount
                  currencyCode
                }
                compareAtPrice {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
                image {
                  id
                  url
                  altText
                  width
                  height
                }
              }
            }
          }
        }
      }
    }
  }`

  const response = await ShopifyData(query)
  const allProducts = response.data.products ? response.data.products.edges : []

  return allProducts
}

export async function getProduct(handle: string) {
  const query = `{
    productByHandle(handle: "${handle}") {
      id
      title
      handle
      description
      images(first: 5) {
        edges {
          node {
            id
            url
            altText
            width
            height
          }
        }
      }
      options {
        id
        name
        values
      }
      variants(first: 25) {
        edges {
          node {
            id
            title
            price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
            selectedOptions {
              name
              value
            }
            image {
              id
              url
              altText
              width
              height
            }
          }
        }
      }
    }
  }`

  const response = await ShopifyData(query)
  const product = response.data.productByHandle ? response.data.productByHandle : []

  // Format the product data to match the expected structure
  return formatShopifyProduct(product)
}

export async function createCheckout() {
  const query = `
    mutation {
      checkoutCreate(input: {}) {
        checkout {
          id
          webUrl
          lineItems(first: 5) {
            edges {
              node {
                id
                title
                quantity
              }
            }
          }
        }
      }
    }
  `

  const response = await ShopifyData(query)
  const checkout = response.data.checkoutCreate.checkout ? response.data.checkoutCreate.checkout : []

  return checkout
}

export async function updateCheckout(checkoutId: string, lineItems: any) {
  const query = `
    mutation {
      checkoutLineItemsReplace(checkoutId: "${checkoutId}", lineItems: ${JSON.stringify(lineItems).replace(/"([^"]+)":/g, "$1:")}) {
        checkout {
          id
          webUrl
          lineItems(first: 5) {
            edges {
              node {
                id
                title
                quantity
              }
            }
          }
        }
      }
    }
  `

  const response = await ShopifyData(query)
  const checkout = response.data.checkoutLineItemsReplace.checkout
    ? response.data.checkoutLineItemsReplace.checkout
    : []

  return checkout
}

export function formatShopifyProduct(product: any) {
  const { id, images: imageConnection, variants: variantConnection, ...rest } = product

  // Add null checks for images
  let images = []
  if (imageConnection && imageConnection.edges) {
    try {
      images = imageConnection.edges.map((edge: any) => edge.node)
    } catch (error) {
      console.error("formatShopifyProduct: Error formatting images", error)
      images = []
    }
  }

  // Add null checks for variants
  let variants = []
  if (variantConnection && variantConnection.edges) {
    try {
      variants = variantConnection.edges.map((edge: any) => edge.node)
    } catch (error) {
      console.error("formatShopifyProduct: Error formatting variants", error)
      variants = []
    }
  }

  return {
    ...rest,
    images,
    variants,
  }
}

export function formatShopifyCollection(collection: any) {
  const { products: productConnection, ...rest } = collection

  // Add null checks and error handling
  if (!productConnection || !productConnection.edges) {
    console.warn("formatShopifyCollection: No products found in collection", collection)
    return {
      ...rest,
      products: [],
    }
  }

  try {
    const products = productConnection.edges.map((edge: any) => formatShopifyProduct(edge.node))
    return {
      ...rest,
      products,
    }
  } catch (error) {
    console.error("formatShopifyCollection: Error formatting products", error)
    return {
      ...rest,
      products: [],
    }
  }
}
