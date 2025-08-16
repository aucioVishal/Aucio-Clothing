"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Filter, X } from "lucide-react"
import { useState } from "react"

interface CollectionFiltersProps {
  collection: string
}

export function CollectionFilters({ collection }: CollectionFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)

  const sizes = collection === "kids" ? ["28", "30", "32", "34", "36"] : ["XS", "S", "M", "L", "XL"]
  const colors = ["Black", "White", "Blue", "Red", "Pink", "Navy", "Brown", "Charcoal"]

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push(`/collections/${collection}`)
  }

  const hasActiveFilters = searchParams.get("sort") || searchParams.get("size") || searchParams.get("color")

  return (
    <>
      <div className="lg:hidden mb-4">
        <Button variant="outline" onClick={() => setIsOpen(!isOpen)} className="w-full justify-between bg-transparent">
          <span className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">Active</span>}
          </span>
          <X className={`h-4 w-4 transition-transform ${isOpen ? "rotate-45" : ""}`} />
        </Button>
      </div>

      <div className={`space-y-6 ${isOpen ? "block" : "hidden lg:block"}`}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sort By</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              value={searchParams.get("sort") || "default"}
              onValueChange={(value) => updateFilter("sort", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select sorting" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name: A to Z</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Size</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {sizes.map((size) => (
                <Button
                  key={size}
                  variant={searchParams.get("size") === size ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateFilter("size", searchParams.get("size") === size ? "" : size)}
                  className="h-10 touch-manipulation"
                >
                  {size}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Color</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {colors.map((color) => (
                <div key={color} className="flex items-center space-x-3 touch-manipulation">
                  <Checkbox
                    id={color}
                    checked={searchParams.get("color") === color.toLowerCase()}
                    onCheckedChange={(checked) => updateFilter("color", checked ? color.toLowerCase() : "")}
                    className="h-5 w-5"
                  />
                  <label htmlFor={color} className="text-sm font-medium cursor-pointer flex-1 py-2">
                    {color}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent touch-manipulation">
            Clear All Filters
          </Button>
        )}
      </div>
    </>
  )
}
