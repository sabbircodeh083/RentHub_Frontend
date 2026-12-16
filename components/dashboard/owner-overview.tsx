"use client"

import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  PackagePlus,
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
import type { OwnerAnalytics } from "@/lib/types"

export function OwnerOverview() {
  const { data, loading, error, refresh } = useApi<OwnerAnalytics>(
    "/owner/analytics"
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Owner Overview"
        description="Track your listed equipment, completed rentals, earnings and monthly performance."
        actions={
          <>
            <Button variant="outline" render={<Link href="/dashboard/owner/equipment" />}>
              My Equipment
            </Button>
            <Button render={<Link href="/dashboard/owner/add-equipment" />}>
              <PackagePlus className="size-4" />
              Add Equipment
            </Button>
          </>
        }
      />

      {error ? (
        <ErrorCard message={error} onRetry={refresh} />
      ) : loading && !data ? (
        <OwnerOverviewSkeleton />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total listed equipment"
              value={data.totalEquipment}
              hint={`${data.approvedEquipment} approved · ${data.pendingEquipment} pending`}
              icon={Package}
            />
            <StatCard
              label="Completed rentals"
              value={data.completedRentals}
              hint={`${data.totalBookings} total booking${data.totalBookings === 1 ? "" : "s"} received`}
              icon={CheckCircle2}
            />
            <StatCard
              label="Total earnings"
              value={formatCurrency(data.totalEarnings)}
              hint="From successful Stripe payments"
              icon={Wallet}
            />
            <StatCard
              label="Pending approval"
              value={data.pendingEquipment}
              hint="Listings waiting for admin review"
              icon={Clock}
            />
          </div>

          <AnalyticsCharts
            bookings={data.monthlyBookings}
            revenue={data.monthlyEarnings}
            revenueLabel="Earnings"
          />

          <Card className="gap-0 overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Recent rentals
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  The latest booking requests for your equipment.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/owner/rentals" />}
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
                  No rental requests yet
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  Once customers book your approved equipment, their requests
                  will show up here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Equipment</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Rental dates</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pr-5">Booked on</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentBookings.map((booking) => (
                      <TableRow key={booking.id}>
                        <TableCell className="max-w-[240px] pl-5">
                          <p className="truncate font-medium text-foreground">
                            {booking.equipmentName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {booking.quantity} unit
                            {booking.quantity === 1 ? "" : "s"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="truncate text-sm font-medium text-foreground">
                            {booking.customerName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {booking.customerEmail}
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

function OwnerOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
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
