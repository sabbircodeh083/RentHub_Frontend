"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, CreditCard, XCircle } from "lucide-react"
import { useSessionContext } from "@/components/session-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function PaymentCancel() {
  const searchParams = useSearchParams()
  const bookingId = searchParams.get("booking_id")
  const { user, isAuthenticated } = useSessionContext()
  const isCustomer = isAuthenticated && user?.role === "customer"

  return (
    <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <XCircle className="size-8" />
      </span>
      <h1 className="font-heading text-2xl font-bold text-foreground">
        Payment cancelled
      </h1>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        No charge was made. Your booking has been saved as{" "}
        <span className="font-medium text-foreground">pending</span> and unpaid —
        you can complete payment any time from My Rentals.
      </p>
      {bookingId && (
        <p className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
          Booking reference:{" "}
          <span className="font-mono text-foreground">{bookingId}</span>
        </p>
      )}
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {isCustomer ? (
          <Button
            size="lg"
            render={<Link href="/dashboard/customer/rentals" />}
          >
            <CreditCard className="size-4" />
            Complete payment in My Rentals
          </Button>
        ) : (
          <Button
            size="lg"
            render={
              <Link
                href={`/login?redirect=${encodeURIComponent("/dashboard/customer/rentals")}`}
              />
            }
          >
            Sign in to view booking
          </Button>
        )}
        <Button size="lg" variant="outline" render={<Link href="/equipment" />}>
          <ArrowLeft className="size-4" />
          Back to equipment
        </Button>
      </div>
    </Card>
  )
}
