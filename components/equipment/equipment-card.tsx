"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, MapPin, PackageCheck, PackageX } from "lucide-react"
import { useSessionContext } from "@/components/session-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"
import type { Equipment } from "@/lib/types"
import { cn } from "@/lib/utils"

type EquipmentCardProps = {
  equipment: Equipment
  className?: string
  /** Optional slot rendered in the card footer (e.g. favorite/remove buttons). */
  footer?: React.ReactNode
}

export function EquipmentCard({
  equipment,
  className,
  footer,
}: EquipmentCardProps) {
  const { isAuthenticated, isPending } = useSessionContext()
  const available = equipment.availableQuantity > 0
  const detailsHref = `/equipment/${equipment.id}`
  // Unauthenticated visitors are sent to login first, then straight back here.
  const viewHref =
    isAuthenticated || isPending
      ? detailsHref
      : `/login?redirect=${encodeURIComponent(detailsHref)}`

  return (
    <Card
      className={cn(
        "group flex h-full flex-col gap-0 overflow-hidden border-border/80 py-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5",
        className
      )}
    >
      <Link
        href={viewHref}
        className="relative block aspect-[4/3] overflow-hidden bg-muted"
        aria-label={`View ${equipment.name}`}
      >
        <Image
          src={equipment.imageUrl}
          alt={equipment.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <Badge
          variant="secondary"
          className="absolute top-3 left-3 border-0 bg-background/90 text-foreground backdrop-blur"
        >
          {equipment.category}
        </Badge>
        <Badge
          variant={available ? "default" : "destructive"}
          className="absolute top-3 right-3 gap-1 border-0 backdrop-blur"
        >
          {available ? (
            <PackageCheck className="size-3.5" />
          ) : (
            <PackageX className="size-3.5" />
          )}
          {available ? `${equipment.availableQuantity} available` : "Unavailable"}
        </Badge>
        <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          {equipment.condition} · {equipment.rentalType}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={viewHref}
            className="font-heading text-lg leading-snug font-semibold text-foreground decoration-primary/60 underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            {equipment.name}
          </Link>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">{equipment.location}</span>
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {equipment.description}
        </p>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-border/70 pt-4">
          <div>
            <p className="font-heading text-2xl font-bold text-foreground">
              {formatCurrency(equipment.rentalPrice)}
              <span className="ml-1 text-xs font-medium text-muted-foreground">
                / {equipment.rentalType.toLowerCase()}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              by {equipment.ownerName}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Button
            className="flex-1"
            variant={available ? "default" : "secondary"}
            render={<Link href={viewHref} />}
          >
            View Details
            <ArrowUpRight className="size-4" />
          </Button>
          {footer}
        </div>
      </div>
    </Card>
  )
}
