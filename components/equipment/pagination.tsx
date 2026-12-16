"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

type PageToken = number | "start-ellipsis" | "end-ellipsis"

function getPageTokens(page: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const tokens: PageToken[] = [1]

  if (page > 4) tokens.push("start-ellipsis")

  const start = Math.max(2, page - 1)
  const end = Math.min(totalPages - 1, page + 1)

  for (let number = start; number <= end; number += 1) {
    tokens.push(number)
  }

  if (page < totalPages - 3) tokens.push("end-ellipsis")

  tokens.push(totalPages)
  return tokens
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const safePage = Math.min(Math.max(1, page), totalPages)
  const tokens = getPageTokens(safePage, totalPages)

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}
    >
      <Button
        variant="outline"
        size="sm"
        disabled={safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
      >
        <ChevronLeft className="size-4" />
        <span className="hidden sm:inline">Previous</span>
      </Button>

      {tokens.map((token) =>
        typeof token === "number" ? (
          <Button
            key={token}
            variant={token === safePage ? "default" : "outline"}
            size="icon-sm"
            aria-current={token === safePage ? "page" : undefined}
            aria-label={`Page ${token}`}
            onClick={() => {
              if (token !== safePage) onPageChange(token)
            }}
          >
            {token}
          </Button>
        ) : (
          <span
            key={token}
            aria-hidden="true"
            className="px-1 text-sm text-muted-foreground"
          >
            …
          </span>
        )
      )}

      <Button
        variant="outline"
        size="sm"
        disabled={safePage >= totalPages}
        onClick={() => onPageChange(safePage + 1)}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="size-4" />
      </Button>
    </nav>
  )
}
