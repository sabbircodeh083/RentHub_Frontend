"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  Heart,
  Info,
  Loader2,
  Mail,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tag,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { BookingDialog } from "@/components/equipment/booking-dialog"
import { useSessionContext } from "@/components/session-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { apiFetch, ApiError } from "@/lib/api"
import {
  formatCurrency,
  formatDate,
  formatRentalUnits,
  initials,
} from "@/lib/format"
import type { Equipment } from "@/lib/types"
import { cn } from "@/lib/utils"

type LoadState =
  | { status: "loading" }
  | { status: "ready"; equipment: Equipment }
  | { status: "not-found" }
  | { status: "error"; message: string }

export function EquipmentDetailsSkeleton() {
  return (
    <div className="page-shell py-8 lg:py-12">
      <Skeleton className="h-4 w-64" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <Skeleton className="aspect-[16/10] w-full rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="mt-6 h-12 w-48" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  )
}

export function EquipmentDetails({ equipmentId }: { equipmentId: string }) {
  const router = useRouter()
  const { user, isAuthenticated, isPending } = useSessionContext()
  const [state, setState] = useState<LoadState>({ status: "loading" })
  const [refreshKey, setRefreshKey] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)
  const [favoriteBusy, setFavoriteBusy] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)

  const loginHref = `/login?redirect=${encodeURIComponent(
    `/equipment/${equipmentId}`
  )}`

  // Equipment details are private: send signed-out visitors to login and back.
  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.replace(loginHref)
    }
  }, [isPending, isAuthenticated, router, loginHref])

  useEffect(() => {
    if (!isAuthenticated) return

    const controller = new AbortController()

    async function load() {
      try {
        const equipment = await apiFetch<Equipment>(
          `/equipment/${equipmentId}`,
          { signal: controller.signal }
        )

        const nextState: LoadState = { status: "ready", equipment }
        setState(nextState)

        if (user?.role === "customer") {
          try {
            const favorites = await apiFetch<Equipment[]>("/favorites", {
              signal: controller.signal,
            })
            setIsFavorite(favorites.some((item) => item.id === equipment.id))
          } catch {
            // Favorites are non-critical for rendering the details page.
          }
        } else {
          setIsFavorite(false)
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return

        if (error instanceof ApiError && error.status === 404) {
          setState({ status: "not-found" })
          return
        }

        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Could not load this equipment. Please try again.",
        })
      }
    }

    void load()

    return () => controller.abort()
  }, [equipmentId, isAuthenticated, user?.role, refreshKey])

  async function toggleFavorite(equipment: Equipment) {
    if (favoriteBusy) return
    setFavoriteBusy(true)

    try {
      if (isFavorite) {
        await apiFetch<{ message: string }>(
          `/favorites/${encodeURIComponent(equipment.id)}`,
          { method: "DELETE" }
        )
        setIsFavorite(false)
        toast.success("Removed from favorites.")
      } else {
        await apiFetch<{ message: string }>("/favorites", {
          method: "POST",
          body: { equipmentId: equipment.id },
        })
        setIsFavorite(true)
        toast.success("Saved to favorites.")
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update favorites. Please try again."
      )
    } finally {
      setFavoriteBusy(false)
    }
  }

  if (isPending || !isAuthenticated) {
    return (
      <div className="page-shell flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16 text-center">
        <Loader2 className="size-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Sign in is required to view equipment details. Redirecting…
        </p>
        <Button variant="outline" size="sm" render={<Link href={loginHref} />}>
          Go to sign in
        </Button>
      </div>
    )
  }

  if (state.status === "loading") {
    return <EquipmentDetailsSkeleton />
  }

  if (state.status === "not-found") {
    return (
      <div className="page-shell py-20">
        <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 border-dashed px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <AlertCircle className="size-6" />
          </span>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Equipment not found
          </h1>
          <p className="text-sm text-muted-foreground">
            This listing may have been removed or is not available for public
            viewing yet.
          </p>
          <Button className="mt-2" render={<Link href="/equipment" />}>
            <ArrowLeft className="size-4" />
            Back to all equipment
          </Button>
        </Card>
      </div>
    )
  }

  if (state.status === "error") {
    return (
      <div className="page-shell py-20">
        <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 border-dashed px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </span>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Could not load equipment
          </h1>
          <p className="text-sm text-muted-foreground">{state.message}</p>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            <RefreshCw className="size-4" />
            Try again
          </Button>
        </Card>
      </div>
    )
  }

  const { equipment } = state
  const isCustomer = user?.role === "customer"
  const isApproved = equipment.status === "approved"
  const isOwnerViewing = user?.id === equipment.ownerId
  const inStock = equipment.availableQuantity > 0
  const canBook = isCustomer && isApproved && inStock

  let blockReason: string | null = null
  if (!isCustomer) {
    blockReason =
      "Only customer accounts can book equipment. Switch to a customer account to rent this item."
  } else if (!isApproved) {
    blockReason = `This listing is ${equipment.status} and cannot be booked until an admin approves it.`
  } else if (!inStock) {
    blockReason = "This equipment is currently out of stock for new bookings."
  }

  const facts = [
    { label: "Category", value: equipment.category },
    { label: "Condition", value: equipment.condition },
    { label: "Rental type", value: `${equipment.rentalType} rate` },
    {
      label: "Available quantity",
      value: `${equipment.availableQuantity} unit${equipment.availableQuantity === 1 ? "" : "s"}`,
    },
    { label: "Location", value: equipment.location },
    { label: "Brand", value: equipment.brand || "Not specified" },
    { label: "Model", value: equipment.model || "Not specified" },
    { label: "Listed on", value: formatDate(equipment.createdAt) },
  ]

  return (
    <div className="page-shell py-8 lg:py-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/equipment" className="transition-colors hover:text-foreground">
          Equipment
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href={`/equipment?category=${encodeURIComponent(equipment.category)}`}
          className="transition-colors hover:text-foreground"
        >
          {equipment.category}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 font-medium text-foreground">
          {equipment.name}
        </span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border bg-muted shadow-sm">
          <Image
            src={equipment.imageUrl}
            alt={equipment.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
          <Badge className="absolute top-4 left-4 border-0 bg-background/90 text-foreground backdrop-blur">
            {equipment.category}
          </Badge>
          <Badge
            variant={inStock ? "default" : "destructive"}
            className="absolute top-4 right-4 gap-1 border-0 backdrop-blur"
          >
            <PackageCheck className="size-3.5" />
            {inStock
              ? `${equipment.availableQuantity} available`
              : "Unavailable"}
          </Badge>
        </div>

        <Card className="gap-0 p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{equipment.rentalType} rental</Badge>
            <Badge variant="outline">{equipment.condition} condition</Badge>
            {equipment.status !== "approved" && (
              <Badge variant="destructive">{equipment.status} listing</Badge>
            )}
          </div>

          <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-foreground sm:text-4xl">
            {equipment.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-primary" />
              {equipment.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarRange className="size-4 text-primary" />
              {equipment.brand || equipment.model
                ? [equipment.brand, equipment.model].filter(Boolean).join(" ")
                : "General equipment"}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-y border-border/70 py-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Rental price
              </p>
              <p className="mt-1 font-heading text-4xl font-bold text-foreground">
                {formatCurrency(equipment.rentalPrice)}
                <span className="ml-1.5 text-sm font-medium text-muted-foreground">
                  / {equipment.rentalType.toLowerCase()}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-primary/10 px-3 py-2 text-xs leading-relaxed text-foreground">
              <span className="block font-semibold">Flexible billing</span>
              Total = rate × {formatRentalUnits(1, equipment.rentalType).split(" ").slice(1).join(" ")} × quantity
            </div>
          </div>

          <p className="mt-5 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
            {equipment.description}
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Button
              size="lg"
              className="h-11 flex-1 text-sm"
              disabled={!canBook}
              onClick={() => setBookingOpen(true)}
            >
              <Sparkles className="size-4" />
              Book Now
            </Button>
            {isCustomer && (
              <Button
                type="button"
                size="lg"
                variant="outline"
                className={cn(
                  "h-11 px-4 text-sm",
                  isFavorite &&
                    "border-primary/60 bg-primary/10 text-foreground"
                )}
                disabled={favoriteBusy}
                onClick={() => void toggleFavorite(equipment)}
                aria-pressed={isFavorite}
              >
                {favoriteBusy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Heart
                    className={cn("size-4", isFavorite && "fill-primary text-primary")}
                  />
                )}
                {isFavorite ? "Saved" : "Favorite"}
              </Button>
            )}
          </div>

          {blockReason && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 p-3 text-sm">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="space-y-1.5">
                <p className="text-muted-foreground">{blockReason}</p>
                {isOwnerViewing && !isApproved && (
                  <Link
                    href="/dashboard/owner/equipment"
                    className="inline-block text-xs font-medium text-foreground underline underline-offset-4"
                  >
                    Manage this listing in your owner dashboard
                  </Link>
                )}
              </div>
            </div>
          )}

          {canBook && (
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary" />
              Secure payment via Stripe Checkout. You are only charged after
              confirming your booking.
            </p>
          )}
        </Card>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="space-y-6">
          <Card className="gap-3 p-6">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Description
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {equipment.description}
            </p>
          </Card>

          <Card className="gap-4 p-6">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Specifications
            </h2>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 text-sm last:border-b-0 sm:last:border-b sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-last-child(-n+2)]:pb-0"
                >
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd className="text-right font-medium text-foreground">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="gap-3 border-primary/30 bg-primary/5 p-6">
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
              <Tag className="size-5 text-primary" />
              Rental terms &amp; conditions
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {equipment.terms}
            </p>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card className="gap-4 p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
              <UserRound className="size-4.5 text-primary" />
              Meet the owner
            </h2>
            <div className="flex items-center gap-3">
              <Avatar className="size-12 border border-border">
                {equipment.ownerImage ? (
                  <AvatarImage src={equipment.ownerImage} alt={equipment.ownerName} />
                ) : null}
                <AvatarFallback className="bg-primary/20 font-semibold text-foreground">
                  {initials(equipment.ownerName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {equipment.ownerName}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <Mail className="size-3.5 shrink-0" />
                  {equipment.ownerEmail}
                </p>
              </div>
            </div>
            <Separator />
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                Verified RentHub owner
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                Equipment reviewed and approved by our team
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                Booking and payment status tracked in your dashboard
              </li>
            </ul>
          </Card>

          <Card className="gap-2 bg-muted/40 p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
              <ShieldCheck className="size-4.5 text-primary" />
              How booking works
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pick your dates and quantity, confirm availability, then complete
              payment on Stripe Checkout. Your booking is instantly marked as
              confirmed and the owner is notified through their dashboard.
            </p>
            <Button
              variant="link"
              className="mt-1 h-auto justify-start p-0 text-sm"
              render={<Link href="/how-it-works" />}
            >
              Learn more about renting
              <ChevronRight className="size-4" />
            </Button>
          </Card>
        </aside>
      </div>

      {isCustomer && (
        <BookingDialog
          equipment={equipment}
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          userPhone={user?.phone}
          userAddress={user?.address}
        />
      )}
    </div>
  )
}
