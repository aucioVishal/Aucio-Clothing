"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect } from "react"
import { createCheckout, updateCheckout } from "@/lib/shopify"
import type { ShopifyCheckout } from "@/types/shopify"

interface CartItem {
  variantId: string
  productId: string
  title: string
  price: number
  compareAtPrice?: number
  quantity: number
  image: string
  handle: string
  selectedOptions: {
    name: string
    value: string
  }[]
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  isLoading: boolean
  checkout: ShopifyCheckout | null
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { variantId: string; quantity: number } }
  | { type: "CLEAR_CART" }
  | { type: "TOGGLE_CART" }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_CHECKOUT"; payload: ShopifyCheckout }
  | { type: "LOAD_CART"; payload: CartItem[] }

const initialState: CartState = {
  items: [],
  isOpen: false,
  isLoading: false,
  checkout: null,
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find((item) => item.variantId === action.payload.variantId)

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.variantId === action.payload.variantId
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item,
          ),
        }
      }

      return {
        ...state,
        items: [...state.items, action.payload],
      }
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.variantId !== action.payload),
      }

    case "UPDATE_QUANTITY":
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.variantId !== action.payload.variantId),
        }
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.variantId === action.payload.variantId ? { ...item, quantity: action.payload.quantity } : item,
        ),
      }

    case "CLEAR_CART":
      return {
        ...state,
        items: [],
      }

    case "TOGGLE_CART":
      return {
        ...state,
        isOpen: !state.isOpen,
      }

    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.payload,
      }

    case "SET_CHECKOUT":
      return {
        ...state,
        checkout: action.payload,
      }

    case "LOAD_CART":
      return {
        ...state,
        items: action.payload,
      }

    default:
      return state
  }
}

interface CartContextType {
  state: CartState
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void
  getTotalItems: () => number
  getTotalPrice: () => number
  checkout: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("aucio-cart")
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        dispatch({ type: "LOAD_CART", payload: parsedCart })
      } catch (error) {
        console.error("Error loading cart from localStorage:", error)
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("aucio-cart", JSON.stringify(state.items))
  }, [state.items])

  const addItem = (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    dispatch({
      type: "ADD_ITEM",
      payload: {
        ...item,
        quantity: item.quantity || 1,
      },
    })
  }

  const removeItem = (variantId: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: variantId })
  }

  const updateQuantity = (variantId: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { variantId, quantity } })
  }

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" })
  }

  const toggleCart = () => {
    dispatch({ type: "TOGGLE_CART" })
  }

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const checkout = async () => {
    dispatch({ type: "SET_LOADING", payload: true })

    try {
      const lineItems = state.items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
      }))

      let checkoutData = state.checkout

      if (!checkoutData) {
        checkoutData = await createCheckout()
        dispatch({ type: "SET_CHECKOUT", payload: checkoutData })
      }

      const updatedCheckout = await updateCheckout(checkoutData.id, lineItems)
      dispatch({ type: "SET_CHECKOUT", payload: updatedCheckout })

      // Redirect to Shopify checkout
      window.location.href = updatedCheckout.webUrl
    } catch (error) {
      console.error("Checkout error:", error)
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const value: CartContextType = {
    state,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    toggleCart,
    getTotalItems,
    getTotalPrice,
    checkout,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
