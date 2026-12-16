"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ClipboardList, Info, Loader2, Search } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/dashboard/empty-state"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { Pagination } from "@/components/equipment/pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { apiFetch, buildQuery } from "@/lib/api"
import { BOOKING_STATUSES } from "@/lib/constants"
import {
  formatCurrency,
  formatDate,
  formatDateOnly,
  formatRentalUnits,
  titleCase,
} from "@/lib/format"
import type {
  Booking,
  BookingStatus,
  Paginated,
  PaymentStatus,
} from "@/lib/types"

const PAGE_SIZE = 10

type BookingStatusFilter = "all" | BookingStatus
type PaymentStatusFilter = "all" | PaymentStatus

const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "paid", "refunded"]

export function AdminRentals() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")
  const [bookingStatusFilter, setBookingStatusFilter] =
    useState<BookingStatusFilter>("all")
  const [paymentStatusFilter, setPaymentStatusFilter] =
    useState<PaymentStatusFilter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)

  const query = buildQuery({
    page,
    limit: PAGE_SIZE,
    search,
    bookingStatus:
      bookingStatusFilter === "all" ? undefined : bookingStatusFilter,
    paymentStatus:
      paymentStatusFilter === "all" ? undefined : paymentStatusFilter,
  })
  const { data, loading, refreshing, error, refresh } = useApi<
    Paginated<Booking>
  >(`/admin/bookings${query}`)

  const hasFilters =
    Boolean(search) ||
    bookingStatusFilter !== "all" ||
    paymentStatusFilter !== "all"

  function clearFilters() {
    setSearchInput("")
    setSearch("")
    setBookingStatusFilter("all")
    setPaymentStatusFilter("all")
    setPage(1)
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  async function updateBookingStatus(
    booking: Booking,
    bookingStatus: BookingStatus
  ) {
    if (bookingStatus === booking.bookingStatus) return
    setBusyId(booking.id)

    try {
      await apiFetch<{ message: string; booking: Booking }>(
        `/admin/bookings/${encodeURIComponent(booking.id)}`,
        { method: "PATCH", body: { bookingStatus } }
      )
      toast.success(
        `Booking for ${booking.equipmentName} marked as ${bookingStatus}.`
      )
      refresh()
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the booking status."
      )
    } finally {
      setBusyId(null)
    }
  }

  const bookings = data?.items ?? []
  const firstLoad = loading && !data

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Rentals"
        description="Monitor every booking across RentHub — search by customer, owner or equipment, filter by payment and booking status, and update statuses when needed."
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="flex w-full max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search customer, owner or equipment..."
              aria-label="Search rentals"
              className="h-9 bg-card pl-9"
            />
          </div>
          <Button type="submit" className="h-9 px-4">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={bookingStatusFilter}
            onValueChange={(value) => {
              setBookingStatusFilter((value ?? "all") as BookingStatusFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              className="w-44 bg-card"
              aria-label="Filter by booking status"
            >
              <SelectValue placeholder="All booking statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All booking statuses</SelectItem>
              {BOOKING_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {titleCase(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={paymentStatusFilter}
            onValueChange={(value) => {
              setPaymentStatusFilter((value ?? "all") as PaymentStatusFilter)
              setPage(1)
            }}
          >
            <SelectTrigger
              className="w-40 bg-card"
              aria-label="Filter by payment status"
            >
              <SelectValue placeholder="All payments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              {PAYMENT_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {titleCase(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Admins can set any booking status from the table below. This is an
          override tool — normal rental progress is managed by owners from
          their dashboard, and refunds are handled separately.
        </p>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : firstLoad ? (
        <Card className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </Card>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={hasFilters ? "No rentals match your filters" : "No rentals booked yet"}
          description={
            hasFilters
              ? "Try a different search term or clear the filters to see all bookings."
              : "Every booking made on RentHub will appear here, from pending unpaid requests to completed rentals."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Rental records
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
            <Table className="min-w-[1260px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Equipment</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Rental period</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Booking status</TableHead>
                  <TableHead className="pr-5">Booked on</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const busy = busyId === booking.id

                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="max-w-[230px] pl-5">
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
                            <Link
                              href={`/equipment/${booking.equipmentId}`}
                              className="block truncate font-medium text-foreground underline-offset-4 hover:underline"
                            >
                              {booking.equipmentName}
                            </Link>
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
                      <TableCell className="max-w-[180px]">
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
                      <TableCell className="max-w-[180px]">
                        <p className="truncate text-sm font-medium text-foreground">
                          {booking.ownerName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {booking.ownerEmail}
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
                        <div className="flex items-center gap-2">
                          <Select
                            value={booking.bookingStatus}
                            disabled={busy}
                            onValueChange={(value) => {
                              if (value) {
                                void updateBookingStatus(
                                  booking,
                                  value as BookingStatus
                                )
                              }
                            }}
                          >
                            <SelectTrigger
                              className="w-36 bg-card"
                              aria-label={`Change booking status for ${booking.equipmentName}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {BOOKING_STATUSES.map((status) => (
                                <SelectItem key={status} value={status}>
                                  {titleCase(status)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {busy && (
                            <Loader2 className="size-4 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="pr-5 text-sm whitespace-nowrap text-muted-foreground">
                        {formatDate(booking.createdAt)}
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
    </div>
  )
}
