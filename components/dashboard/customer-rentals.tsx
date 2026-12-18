"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  Info,
  Loader2,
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
import type { Booking, Paginated } from "@/lib/types"

const PAGE_SIZE = 8

type MyBookingsResponse = Paginated<Booking> & {
  unpaidCount?: number
}

export function CustomerRentals() {
  const [page, setPage] = useState(1)
  const [payingId, setPayingId] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const { data, loading, refreshing, error, refresh } =
    useApi<MyBookingsResponse>(
      `/bookings/my?page=${page}&limit=${PAGE_SIZE}`
    )

  async function handlePay(booking: Booking) {
    setPayingId(booking.id)
    try {
      const checkout = await apiFetch<{ url: string; sessionId: string }>(
        "/payments/checkout",
        { method: "POST", body: { bookingId: booking.id } }
      )

      if (!checkout.url) {
        throw new Error("Stripe did not return a checkout URL.")
      }

      window.location.assign(checkout.url)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start checkout. Please try again."
      )
      setPayingId(null)
    }
  }

  async function handleCancel() {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await apiFetch<{ message: string }>(
        `/bookings/${cancelTarget.id}/cancel`,
        { method: "PATCH" }
      )
      toast.success("Booking cancelled.")
      setCancelTarget(null)
      refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel booking."
      )
    } finally {
      setCancelling(false)
    }
  }

  const bookings = data?.items ?? []
  const firstLoad = loading && !data
  const unpaidCount =
    data?.unpaidCount ??
    bookings.filter(
      (booking) =>
        booking.paymentStatus === "unpaid" &&
        booking.bookingStatus !== "cancelled"
    ).length
  const hasBookings = (data?.total ?? 0) > 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Rentals"
        description="Track every booking you have made — pay for pending rentals, follow their status and cancel when plans change."
        actions={
          <Button render={<Link href="/equipment" />}>
            <CalendarDays className="size-4" />
            Book equipment
          </Button>
        }
      />

      {!error && data && unpaidCount > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/10 p-3.5 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            You have{" "}
            <span className="font-medium text-foreground">
              {unpaidCount} unpaid booking{unpaidCount === 1 ? "" : "s"}
            </span>
            . Complete Stripe Checkout from the actions column to confirm{" "}
            {unpaidCount === 1 ? "it" : "them"} — paid bookings are confirmed
            immediately.
          </p>
        </div>
      )}

      {!error && data && unpaidCount === 0 && hasBookings && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-muted-foreground">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p>
            All payments are up to date. Your bookings are confirmed and ready
            for the owner to prepare.
          </p>
        </div>
      )}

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
          title="No rentals yet"
          description="You have not booked any equipment yet. Browse the catalogue to find what you need and reserve it in minutes."
          action={
            <Button render={<Link href="/equipment" />}>Explore equipment</Button>
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Rental history
            </h2>
            <p className="text-xs text-muted-foreground">
              {data?.total ?? 0} booking{(data?.total ?? 0) === 1 ? "" : "s"} · page{" "}
              {data?.page ?? page} of {data?.totalPages ?? 1}
            </p>
          </div>

          <div
            className={
              refreshing ? "overflow-x-auto opacity-60 transition-opacity" : "overflow-x-auto"
            }
          >
            <Table className="min-w-[980px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipment</TableHead>
                  <TableHead>Start date</TableHead>
                  <TableHead>End date</TableHead>
                  <TableHead>Booking date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Booking status</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const canPay =
                    booking.paymentStatus === "unpaid" &&
                    booking.bookingStatus !== "cancelled"
                  const canCancel =
                    booking.bookingStatus === "pending" ||
                    booking.bookingStatus === "confirmed"
                  const isPaying = payingId === booking.id

                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="max-w-[260px] pl-5">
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
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDateOnly(booking.startDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDateOnly(booking.endDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(booking.createdAt)}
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
                          variant={BOOKING_STATUS_BADGE[booking.bookingStatus]}
                        >
                          {titleCase(booking.bookingStatus)}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          {canPay && (
                            <Button
                              size="sm"
                              disabled={isPaying}
                              onClick={() => void handlePay(booking)}
                            >
                              {isPaying ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="size-3.5" />
                              )}
                              Pay now
                            </Button>
                          )}
                          {canCancel && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setCancelTarget(booking)}
                            >
                              <XCircle className="size-3.5" />
                              Cancel
                            </Button>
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
            <span className="font-medium text-foreground">
              {cancelTarget?.equipmentName}
            </span>{" "}
            for {cancelTarget ? formatDateOnly(cancelTarget.startDate) : ""} –{" "}
            {cancelTarget ? formatDateOnly(cancelTarget.endDate) : ""} will be
            marked as cancelled. This cannot be undone
            {cancelTarget?.paymentStatus === "paid"
              ? ". For paid bookings, contact support about a refund."
              : "."}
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
