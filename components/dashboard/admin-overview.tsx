"use client"

import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  Users,
  Wallet,
} from "lucide-react"
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts"
import { ErrorCard } from "@/components/dashboard/error-card"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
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
import { BOOKING_STATUS_BADGE } from "@/lib/constants"
import {
  formatCurrency,
  formatDate,
  formatDateOnly,
  titleCase,
} from "@/lib/format"
import type { AdminAnalytics } from "@/lib/types"

export function AdminOverview() {
  const { data, loading, error, refresh } = useApi<AdminAnalytics>(
    "/admin/analytics"
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Analytics"
        description="Platform-wide health at a glance — users, equipment approvals, bookings, completed rentals and revenue."
        actions={
          <>
            <Button
              variant="outline"
              render={<Link href="/dashboard/admin/equipment" />}
            >
              Review listings
            </Button>
            <Button render={<Link href="/dashboard/admin/users" />}>
              <Users className="size-4" />
              Manage users
            </Button>
          </>
        }
      />

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : loading && !data ? (
        <AdminOverviewSkeleton />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            <StatCard
              label="Total users"
              value={data.totalUsers}
              hint={`${data.totalCustomers} customers · ${data.totalOwners} owners · ${data.totalAdmins} admins`}
              icon={Users}
            />
            <StatCard
              label="Total equipment"
              value={data.totalEquipment}
              hint={`${data.approvedEquipment} approved · ${data.pendingEquipment} pending`}
              icon={Package}
            />
            <StatCard
              label="Total bookings"
              value={data.totalBookings}
              hint="Across every customer and owner"
              icon={ClipboardList}
            />
            <StatCard
              label="Pending approvals"
              value={data.pendingApprovals}
              hint={
                data.pendingApprovals > 0
                  ? "Listings waiting for your review"
                  : "Nothing waiting for review"
              }
              icon={Clock}
              className={
                data.pendingApprovals > 0
                  ? "border-primary/50 bg-primary/5"
                  : undefined
              }
            />
            <StatCard
              label="Completed rentals"
              value={data.completedRentals}
              hint="Bookings marked as completed"
              icon={CheckCircle2}
            />
            <StatCard
              label="Total revenue"
              value={formatCurrency(data.totalRevenue)}
              hint="From successful Stripe payments"
              icon={Wallet}
            />
          </div>

          <AnalyticsCharts
            bookings={data.monthlyBookings}
            revenue={data.monthlyRevenue}
            revenueLabel="Revenue"
          />

          <Card className="gap-0 overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Recent bookings
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  The latest rental activity across RentHub.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/admin/rentals" />}
              >
                View all rentals
                <ArrowRight className="size-4" />
              </Button>
            </div>

            {data.recentBookings.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <ClipboardList className="size-5" />
                </span>
                <p className="font-heading text-base font-semibold text-foreground">
                  No bookings yet
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  As soon as customers start booking equipment, the newest
                  rentals will show up here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[980px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Equipment</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Rental dates</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Booking status</TableHead>
                      <TableHead className="pr-5">Booked on</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="max-w-[220px] pl-5">
                          <p className="truncate font-medium text-foreground">
                            {booking.equipmentName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {booking.quantity} unit
                            {booking.quantity === 1 ? "" : "s"} ·{" "}
                            {booking.equipmentCategory}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          <p className="truncate text-sm font-medium text-foreground">
                            {booking.customerName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {booking.customerEmail}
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
                          {formatDateOnly(booking.startDate)} →{" "}
                          {formatDateOnly(booking.endDate)}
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
                        <TableCell className="pr-5 text-sm whitespace-nowrap text-muted-foreground">
                          {formatDate(booking.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </>
      ) : null}
    </div>
  )
}

function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="gap-3 p-5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3.5 w-36" />
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}
