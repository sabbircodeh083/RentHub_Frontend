"use client"

import { useState } from "react"
import Link from "next/link"
import { Heart, HeartOff, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/dashboard/empty-state"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { EquipmentCard } from "@/components/equipment/equipment-card"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApi } from "@/hooks/use-api"
import { apiFetch } from "@/lib/api"
import type { Equipment } from "@/lib/types"

export function CustomerFavorites() {
  const [busyId, setBusyId] = useState<string | null>(null)
  const { data, loading, error, refresh } = useApi<Equipment[]>("/favorites")

  async function removeFavorite(equipment: Equipment) {
    setBusyId(equipment.id)
    try {
      await apiFetch<{ message: string }>(
        `/favorites/${encodeURIComponent(equipment.id)}`,
        { method: "DELETE" }
      )
      toast.success(`Removed ${equipment.name} from favorites.`)
      refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not remove the item from favorites."
      )
    } finally {
      setBusyId(null)
    }
  }

  const items = data ?? []
  const firstLoad = loading && !data

  return (
    <div className="space-y-6">
      <PageHeader
        title="Favorites"
        description="Equipment you have saved for later. Favorites are stored in your account across devices."
        actions={
          <Button variant="outline" render={<Link href="/equipment" />}>
            <Heart className="size-4" />
            Find more equipment
          </Button>
        }
      />

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="Tap the Favorite button on any equipment details page to save it here for quick access later."
          action={
            <Button render={<Link href="/equipment" />}>Browse equipment</Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {items.map((equipment) => {
            const busy = busyId === equipment.id
            return (
              <EquipmentCard
                key={equipment.id}
                equipment={equipment}
                footer={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Remove ${equipment.name} from favorites`}
                    title="Remove from favorites"
                    disabled={busy}
                    onClick={() => void removeFavorite(equipment)}
                    className="shrink-0"
                  >
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <HeartOff className="size-4" />
                    )}
                  </Button>
                }
              />
            )
          })}
        </div>
      )}

      {!firstLoad && !error && items.length > 0 && (
        <Card className="flex items-center gap-3 bg-primary/5 p-4 text-sm text-muted-foreground">
          <Heart className="size-4 shrink-0 text-primary" />
          <p>
            {items.length} saved item{items.length === 1 ? "" : "s"}. Availability
            can change quickly — open an item to check current stock and book
            your dates.
          </p>
        </Card>
      )}
    </div>
  )
}
