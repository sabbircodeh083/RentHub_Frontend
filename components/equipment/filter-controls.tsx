"use client"

import { RotateCcw, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { EQUIPMENT_CATEGORIES, RENTAL_TYPES } from "@/lib/constants"

export type EquipmentFilters = {
  search: string
  category: string
  rentalType: string
  minPrice: string
  maxPrice: string
  availability: string
  sort: string
}

export const DEFAULT_FILTERS: EquipmentFilters = {
  search: "",
  category: "all",
  rentalType: "all",
  minPrice: "",
  maxPrice: "",
  availability: "all",
  sort: "newest",
}

type FilterControlsProps = {
  filters: EquipmentFilters
  onFilterChange: (patch: Partial<EquipmentFilters>) => void
  onApplyPrice: (minPrice: string, maxPrice: string) => void
  onReset: () => void
}

export function FilterControls({
  filters,
  onFilterChange,
  onApplyPrice,
  onReset,
}: FilterControlsProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.rentalType !== "all" ||
    filters.availability !== "all" ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "" ||
    filters.sort !== "newest"

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="size-4 text-primary" />
        <h2 className="font-heading text-base font-semibold text-foreground">
          Filters
        </h2>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="xs"
            onClick={onReset}
            className="ml-auto text-muted-foreground"
          >
            <RotateCcw className="size-3" />
            Reset all
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`category-${filters.category}`}>Category</Label>
        <Select
          value={filters.category}
          onValueChange={(value) => onFilterChange({ category: value ?? "all" })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {EQUIPMENT_CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Rental type</Label>
        <Select
          value={filters.rentalType}
          onValueChange={(value) =>
            onFilterChange({ rentalType: value ?? "all" })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All rental types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All rental types</SelectItem>
            {RENTAL_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Availability</Label>
        <Select
          value={filters.availability}
          onValueChange={(value) =>
            onFilterChange({ availability: value ?? "all" })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Any availability" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any availability</SelectItem>
            <SelectItem value="available">Available now</SelectItem>
            <SelectItem value="unavailable">Currently unavailable</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <form
        key={`${filters.minPrice}-${filters.maxPrice}`}
        onSubmit={(event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          onApplyPrice(
            String(form.get("minPrice") ?? "").trim(),
            String(form.get("maxPrice") ?? "").trim()
          )
        }}
        className="space-y-2"
      >
        <Label>Price range (USD)</Label>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <Input
            name="minPrice"
            type="number"
            min={0}
            step="1"
            inputMode="decimal"
            placeholder="Min"
            defaultValue={filters.minPrice}
            aria-label="Minimum rental price"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <Input
            name="maxPrice"
            type="number"
            min={0}
            step="1"
            inputMode="decimal"
            placeholder="Max"
            defaultValue={filters.maxPrice}
            aria-label="Maximum rental price"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="w-full">
          Apply price range
        </Button>
      </form>

      <Separator />

      <div className="space-y-2">
        <Label>Sort by</Label>
        <Select
          value={filters.sort}
          onValueChange={(value) => onFilterChange({ sort: value ?? "newest" })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Newest first" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="price_asc">Price: low to high</SelectItem>
            <SelectItem value="price_desc">Price: high to low</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
