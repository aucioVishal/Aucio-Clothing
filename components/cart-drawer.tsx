"use client"

import { ShoppingBag, Plus, Minus, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/contexts/cart-context"
import Link from "next/link"

export function CartDrawer() {
  const { state, removeItem, updateQuantity, toggleCart, getTotalItems, getTotalPrice, checkout } = useCart()

  const totalItems = getTotalItems()
  const totalPrice = getTotalPrice()

  return (
    <Sheet open={state.isOpen} onOpenChange={toggleCart}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col h-full">
        <SheetHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Shopping Cart
              {totalItems > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {totalItems}
                </Badge>
              )}
            </SheetTitle>
            <Button variant="ghost" size="icon" onClick={toggleCart} className="sm:hidden">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </SheetHeader>

        {state.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <ShoppingBag className="h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
            <p className="text-gray-600 mb-6 max-w-sm">Add some items to get started!</p>
            <Button onClick={toggleCart} asChild className="w-full sm:w-auto">
              <Link href="/collections">Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4 -mx-6 px-6">
              <div className="space-y-4">
                {state.items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg bg-white shadow-sm"
                  >
                    <div className="flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-md"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.handle}`}
                        className="font-medium text-gray-900 hover:text-blue-600 transition-colors line-clamp-2"
                        onClick={toggleCart}
                      >
                        {item.title}
                      </Link>

                      <div className="mt-1 text-sm text-gray-600">
                        {item.selectedOptions.map((option, index) => (
                          <span key={option.name}>
                            {option.value}
                            {index < item.selectedOptions.length - 1 && " • "}
                          </span>
                        ))}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                                          <span className="font-semibold text-gray-900">₹{item.price.toFixed(2)}</span>
                {item.compareAtPrice && (
                  <span className="text-sm text-gray-500 line-through">
                    ₹{item.compareAtPrice.toFixed(2)}
                  </span>
                )}
                        </div>

                        <div className="flex items-center gap-1 sm:gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent touch-manipulation"
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>

                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>

                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent touch-manipulation"
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 touch-manipulation ml-1"
                            onClick={() => removeItem(item.variantId)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-shrink-0 border-t pt-4 sm:pt-6 space-y-4 bg-white">
              <div className="flex items-center justify-between text-lg sm:text-xl font-semibold">
                <span>Total</span>
                <span>₹{totalPrice.toFixed(2)}</span>
              </div>

              <div className="space-y-3">
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 h-12 sm:h-auto text-base font-medium touch-manipulation"
                  size="lg"
                  onClick={checkout}
                  disabled={state.isLoading}
                >
                  {state.isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </div>
                  ) : (
                    "Checkout"
                  )}
                </Button>

                <Button
                  variant="outline"
                  className="w-full bg-transparent h-12 sm:h-auto text-base touch-manipulation"
                  onClick={toggleCart}
                  asChild
                >
                  <Link href="/collections">Continue Shopping</Link>
                </Button>
              </div>

              <p className="text-xs text-gray-600 text-center">Shipping and taxes calculated at checkout</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
