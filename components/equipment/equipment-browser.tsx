"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  PackageOpen,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { EquipmentCard } from "@/components/equipment/equipment-card"
import {
  FilterControls,
  type EquipmentFilters,
} from "@/components/equipment/filter-controls"
import { Pagination } from "@/components/equipment/pagination"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { apiFetch, buildQuery } from "@/lib/api"
import { EQUIPMENT_CATEGORIES, RENTAL_TYPES } from "@/lib/constants"
import { formatCurrency } from "@/lib/format"
import type { Equipment, Paginated } from "@/lib/types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 9

const EMPTY_PAGE: Paginated<Equipment> = {
  items: [],
  total: 0,
  page: 1,
  limit: PAGE_SIZE,
  totalPages: 1,
}

const SORT_VALUES = ["newest", "price_asc", "price_desc"]
const AVAILABILITY_VALUES = ["available", "unavailable"]

function readFilters(params: URLSearchParams): EquipmentFilters {
  const category = params.get("category") ?? ""
  const rentalType = params.get("rentalType") ?? ""
  const availability = params.get("availability") ?? ""
  const sort = params.get("sort") ?? ""

  return {
    search: params.get("search") ?? "",
    category: (EQUIPMENT_CATEGORIES as readonly string[]).includes(category)
      ? category
      : "all",
    rentalType: (RENTAL_TYPES as readonly string[]).includes(rentalType)
      ? rentalType
      : "all",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    availability: AVAILABILITY_VALUES.includes(availability)
      ? availability
      : "all",
    sort: SORT_VALUES.includes(sort) ? sort : "newest",
  }
}

function GridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex items-center justify-between pt-3">
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-8 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function EquipmentBrowser() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const resultsRef = useRef<HTMLDivElement | null>(null)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  const paramsString = searchParams.toString()
  const filters = useMemo(
    () => readFilters(new URLSearchParams(paramsString)),
    [paramsString]
  )
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
  )

  const requestKey = `${paramsString}#${retryKey}`
  const [state, setState] = useState<{
    key: string
    data: Paginated<Equipment>
    error: string | null
  }>({ key: "", data: EMPTY_PAGE, error: null })

  const isLoading = state.key !== requestKey
  const showInitialSkeleton = isLoading && state.key === ""

  useEffect(() => {
    const controller = new AbortController()
    const currentKey = `${searchParams.toString()}#${retryKey}`

    const query = buildQuery({
      search: readFilters(searchParams).search,
      category:
        readFilters(searchParams).category === "all"
          ? undefined
          : readFilters(searchParams).category,
      rentalType:
        readFilters(searchParams).rentalType === "all"
          ? undefined
          : readFilters(searchParams).rentalType,
      minPrice: readFilters(searchParams).minPrice,
      maxPrice: readFilters(searchParams).maxPrice,
      availability:
        readFilters(searchParams).availability === "all"
          ? undefined
          : readFilters(searchParams).availability,
      sort: readFilters(searchParams).sort,
      page: Math.max(
        1,
        Number.parseInt(searchParams.get("page") ?? "1", 10) || 1
      ),
      limit: PAGE_SIZE,
    })

    apiFetch<Paginated<Equipment>>(`/equipment${query}`, {
      auth: false,
      signal: controller.signal,
    })
      .then((response) => {
        setState({ key: currentKey, data: response, error: null })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return

        setState((previous) => ({
          key: currentKey,
          data: previous.key === "" ? EMPTY_PAGE : previous.data,
          error:
            error instanceof Error
              ? error.message
              : "Could not load equipment. Please try again.",
        }))
      })

    return () => controller.abort()
  }, [searchParams, retryKey])

  const updateParams = useCallback(
    (
      patch: Partial<Record<keyof EquipmentFilters | "page", string>>,
      { resetPage = true }: { resetPage?: boolean } = {}
    ) => {
      const next = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(patch)) {
        const isDefault =
          !value ||
          value === "all" ||
          (key === "sort" && value === "newest") ||
          (key === "page" && value === "1")

        if (isDefault) {
          next.delete(key)
        } else {
          next.set(key, value)
        }
      }

      if (resetPage) next.delete("page")

      const query = next.toString()
      router.push(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      })
    },
    [pathname, router, searchParams]
  )

  function handleFilterChange(patch: Partial<EquipmentFilters>) {
    updateParams(patch)
  }

  function handleApplyPrice(minPrice: string, maxPrice: string) {
    let min = minPrice
    let max = maxPrice

    // Swap reversed bounds instead of returning zero results.
    if (min && max && Number(min) > Number(max)) {
      ;[min, max] = [max, min]
    }

    updateParams({ minPrice: min, maxPrice: max })
    setMobileFiltersOpen(false)
  }

  function handleReset() {
    const next = new URLSearchParams()
    if (filters.search) next.set("search", filters.search)
    const query = next.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  function handlePageChange(nextPage: number) {
    updateParams({ page: String(nextPage) }, { resetPage: false })
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const activeChips: { label: string; onRemove: () => void }[] = []

  if (filters.search) {
    activeChips.push({
      label: `Search: “${filters.search}”`,
      onRemove: () => updateParams({ search: "" }),
    })
  }
  if (filters.category !== "all") {
    activeChips.push({
      label: filters.category,
      onRemove: () => updateParams({ category: "all" }),
    })
  }
  if (filters.rentalType !== "all") {
    activeChips.push({
      label: `${filters.rentalType} rate`,
      onRemove: () => updateParams({ rentalType: "all" }),
    })
  }
  if (filters.availability !== "all") {
    activeChips.push({
      label:
        filters.availability === "available"
          ? "Available now"
          : "Currently unavailable",
      onRemove: () => updateParams({ availability: "all" }),
    })
  }
  if (filters.minPrice || filters.maxPrice) {
    const label =
      filters.minPrice && filters.maxPrice
        ? `${formatCurrency(Number(filters.minPrice))} – ${formatCurrency(Number(filters.maxPrice))}`
        : filters.minPrice
          ? `From ${formatCurrency(Number(filters.minPrice))}`
          : `Up to ${formatCurrency(Number(filters.maxPrice))}`

    activeChips.push({
      label,
      onRemove: () => updateParams({ minPrice: "", maxPrice: "" }),
    })
  }

  const data = state.data
  const error = isLoading ? null : state.error

  return (
    <div className="page-shell py-10 lg:py-14">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <form
          key={filters.search}
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            updateParams({ search: String(form.get("search") ?? "").trim() })
          }}
          className="flex w-full max-w-xl items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="search"
              type="search"
              defaultValue={filters.search}
              placeholder="Search by name, location or category..."
              aria-label="Search equipment"
              className="h-10 bg-card pl-9"
            />
          </div>
          <Button type="submit" size="lg" className="h-10 px-5">
            Search
          </Button>
        </form>

        <div className="flex items-center justify-between gap-3 lg:justify-end">
          {!isLoading && !error && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              <span className="font-semibold text-foreground">{data.total}</span>{" "}
              {data.total === 1 ? "item" : "items"} found
            </p>
          )}
          {isLoading && !showInitialSkeleton && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="size-3.5 animate-spin" />
              Updating results…
            </p>
          )}

          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="lg" className="h-10 lg:hidden" />
              }
            >
              <SlidersHorizontal className="size-4" />
              Filters
            </SheetTrigger>
            <SheetContent side="left" className="w-85 overflow-y-auto p-5">
              <SheetHeader className="sr-only">
                <SheetTitle>Filter equipment</SheetTitle>
              </SheetHeader>
              <FilterControls
                filters={filters}
                onFilterChange={handleFilterChange}
                onApplyPrice={handleApplyPrice}
                onReset={handleReset}
              />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <FilterControls
              filters={filters}
              onFilterChange={(patch) => {
                handleFilterChange(patch)
                setMobileFiltersOpen(false)
              }}
              onApplyPrice={handleApplyPrice}
              onReset={handleReset}
            />
          </div>
        </aside>

        <div ref={resultsRef} className="scroll-mt-24">
          {activeChips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Active
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent"
                >
                  {chip.label}
                  <X className="size-3" />
                </button>
              ))}
            </div>
          )}

          {showInitialSkeleton ? (
            <GridSkeleton />
          ) : error ? (
            <Card className="flex flex-col items-center gap-3 border-dashed px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <RefreshCw className="size-6" />
              </span>
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Could not load equipment
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                className="mt-2"
                onClick={() => setRetryKey((key) => key + 1)}
              >
                Try again
              </Button>
            </Card>
          ) : data.items.length === 0 ? (
            <Card className="flex flex-col items-center gap-3 border-dashed px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
                <PackageOpen className="size-6" />
              </span>
              <h2 className="font-heading text-lg font-semibold text-foreground">
                No equipment matches your filters
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Try a different keyword, widen your price range or clear the
                filters to see everything available.
              </p>
              <Button variant="outline" className="mt-2" onClick={handleReset}>
                <RefreshCw className="size-4" />
                Clear filters
              </Button>
            </Card>
          ) : (
            <div
              aria-busy={isLoading}
              className={cn(
                "grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3",
                isLoading && "pointer-events-none opacity-50"
              )}
            >
              {data.items.map((item) => (
                <EquipmentCard key={item.id} equipment={item} />
              ))}
            </div>
          )}

          {!showInitialSkeleton && !error && (
            <Pagination
              page={page}
              totalPages={data.totalPages}
              onPageChange={handlePageChange}
              className="mt-10"
            />
          )}
        </div>
      </div>
    </div>
  )
}
