"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Info,
  Loader2,
  PlayCircle,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/dashboard/empty-state"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/equipment/pagination"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useApi } from "@/hooks/use-api"
import { apiFetch } from "@/lib/api"
import { BOOKING_STATUS_BADGE } from "@/lib/constants"
import {
  formatCurrency,
  formatDate,
  formatDateOnly,
  formatRentalUnits,
  titleCase,
} from "@/lib/format"
import type { Booking, BookingStatus, Paginated } from "@/lib/types"

const PAGE_SIZE = 10

type Transition = {
  status: BookingStatus
  label: string
  icon: React.ComponentType<{ className?: string }>
  tone: "default" | "secondary" | "destructive"
}

/** Mirrors the OWNER_TRANSITIONS table enforced by the backend. */
function availableTransitions(booking: Booking): Transition[] {
  const paid = booking.paymentStatus === "paid"

  if (booking.bookingStatus === "pending") {
    return [
      { status: "cancelled", label: "Cancel", icon: XCircle, tone: "destructive" },
    ]
  }

  if (booking.bookingStatus === "confirmed") {
    const transitions: Transition[] = []

    if (paid) {
      transitions.push({
        status: "active",
        label: "Start rental",
        icon: PlayCircle,
        tone: "default",
      })
      transitions.push({
        status: "completed",
        label: "Complete",
        icon: CheckCircle2,
        tone: "secondary",
      })
    }

    transitions.push({
      status: "cancelled",
      label: "Cancel",
      icon: XCircle,
      tone: "destructive",
    })

    return transitions
  }

  if (booking.bookingStatus === "active") {
    const transitions: Transition[] = []

    if (paid) {
      transitions.push({
        status: "completed",
        label: "Complete",
        icon: CheckCircle2,
        tone: "default",
      })
    }

    transitions.push({
      status: "cancelled",
      label: "Cancel",
      icon: XCircle,
      tone: "destructive",
    })

    return transitions
  }

  return []
}

export function OwnerRentals() {
  const [page, setPage] = useState(1)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const { data, loading, refreshing, error, refresh } = useApi<
    Paginated<Booking>
  >(`/owner/bookings?page=${page}&limit=${PAGE_SIZE}`)

  async function updateStatus(booking: Booking, nextStatus: BookingStatus) {
    setUpdatingId(booking.id)

    try {
      await apiFetch<{ message: string; booking: Booking }>(
        `/owner/bookings/${encodeURIComponent(booking.id)}`,
        { method: "PATCH", body: { bookingStatus: nextStatus } }
      )
      toast.success(`Booking marked as ${nextStatus}.`)
      refresh()
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the booking status."
      )
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleCancel() {
    if (!cancelTarget) return
    setCancelling(true)

    try {
      await apiFetch<{ message: string; booking: Booking }>(
        `/owner/bookings/${encodeURIComponent(cancelTarget.id)}`,
        { method: "PATCH", body: { bookingStatus: "cancelled" } }
      )
      toast.success("Booking cancelled.")
      setCancelTarget(null)
      refresh()
    } catch (cancelError) {
      toast.error(
        cancelError instanceof Error
          ? cancelError.message
          : "Could not cancel the booking."
      )
    } finally {
      setCancelling(false)
    }
  }

  const bookings = data?.items ?? []
  const firstLoad = loading && !data

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Equipment Rentals"
        description="Manage rental requests for your equipment. Move paid bookings from confirmed to active, then completed when the item is returned."
        actions={
          <Button variant="outline" render={<Link href="/dashboard/owner/equipment" />}>
            My Equipment
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Only paid bookings can be started or completed. Unpaid requests stay
          pending until the customer finishes Stripe Checkout. Cancelling a paid
          booking releases the dates — arrange any refund with the customer.
        </p>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <Card className="space-y-3 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No rental requests yet"
          description="When customers book your approved equipment, their requests will appear here so you can manage the rental."
          action={
            <Button variant="outline" render={<Link href="/dashboard/owner/equipment" />}>
              Review my listings
            </Button>
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Rental requests
            </h2>
            <p className="text-xs text-muted-foreground">
              {data?.total ?? 0} booking{(data?.total ?? 0) === 1 ? "" : "s"} ·
              page {data?.page ?? page} of {data?.totalPages ?? 1}
            </p>
          </div>

          <div
            className={
              refreshing
                ? "overflow-x-auto opacity-60 transition-opacity"
                : "overflow-x-auto"
            }
          >
            <Table className="min-w-[1120px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipment</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Rental period</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Booking status</TableHead>
                  <TableHead>Booked on</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const transitions = availableTransitions(booking)
                  const busy = updatingId === booking.id

                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="max-w-[240px] pl-5">
                        <div className="flex items-center gap-3">
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                            <Image
                              src={booking.equipmentImage}
                              alt={booking.equipmentName}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {booking.equipmentName}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {booking.quantity} unit
                              {booking.quantity === 1 ? "" : "s"} ·{" "}
                              {formatRentalUnits(
                                booking.durationUnits,
                                booking.rentalType
                              )}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <p className="truncate text-sm font-medium text-foreground">
                          {booking.customerName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {booking.customerEmail}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {booking.contactNumber}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        <p>
                          {formatDateOnly(booking.startDate)} →{" "}
                          {formatDateOnly(booking.endDate)}
                        </p>
                        <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                          {booking.deliveryAddress}
                        </p>
                      </TableCell>
                      <TableCell className="font-medium whitespace-nowrap">
                        {formatCurrency(booking.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            booking.paymentStatus === "paid"
                              ? "default"
                              : booking.paymentStatus === "refunded"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {titleCase(booking.paymentStatus)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            BOOKING_STATUS_BADGE[booking.bookingStatus]
                          }
                        >
                          {titleCase(booking.bookingStatus)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDate(booking.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {transitions.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              No actions
                            </span>
                          ) : (
                            transitions.map((transition) => {
                              const Icon = transition.icon
                              const isCancel =
                                transition.status === "cancelled"

                              return (
                                <Button
                                  key={transition.status}
                                  size="sm"
                                  variant={
                                    transition.tone === "destructive"
                                      ? "outline"
                                      : transition.tone
                                  }
                                  className={
                                    transition.tone === "destructive"
                                      ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
                                      : undefined
                                  }
                                  disabled={busy || cancelling}
                                  onClick={() => {
                                    if (isCancel) {
                                      setCancelTarget(booking)
                                    } else {
                                      void updateStatus(
                                        booking,
                                        transition.status
                                      )
                                    }
                                  }}
                                >
                                  {busy && !isCancel ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <Icon className="size-3.5" />
                                  )}
                                  {transition.label}
                                </Button>
                              )
                            })
                          )}
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`View ${booking.equipmentName}`}
                            title="View equipment"
                            render={
                              <Link href={`/equipment/${booking.equipmentId}`} />
                            }
                          >
                            <ExternalLink className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="border-t border-border px-5 py-4">
            <Pagination
              page={page}
              totalPages={data?.totalPages ?? 1}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null)
        }}
        title="Cancel this booking?"
        description={
          <>
            The booking for{" "}
            <span className="font-medium text-foreground">
              {cancelTarget?.equipmentName}
            </span>{" "}
            by {cancelTarget?.customerName} will be marked as cancelled and the
            dates will become available again.
            {cancelTarget?.paymentStatus === "paid"
              ? " This booking was paid — you may need to arrange a refund with the customer."
              : ""}
          </>
        }
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        destructive
        loading={cancelling}
        onConfirm={handleCancel}
      />
    </div>
  )
}
