"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  XCircle,
} from "lucide-react"
import { useSessionContext } from "@/components/session-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { apiFetch } from "@/lib/api"
import type { Booking } from "@/lib/types"

export function PaymentCancel() {
  const searchParams = useSearchParams()
  const bookingId = searchParams.get("booking_id")
  const { user, isAuthenticated } = useSessionContext()
  const isCustomer = isAuthenticated && user?.role === "customer"
  const [booking, setBooking] = useState<Booking | null>(null)
  const [checkedKey, setCheckedKey] = useState<string | null>(null)

  // A checkout that was cancelled earlier may have been paid from My Rentals
  // since then. Check the booking so a stale "Payment cancelled" message is
  // replaced with the real, up-to-date payment status.
  useEffect(() => {
    if (!bookingId || !isCustomer) return

    const controller = new AbortController()

    apiFetch<Booking>(`/bookings/${encodeURIComponent(bookingId)}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setBooking(data)
        setCheckedKey(bookingId)
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        // Best-effort check: fall back to the cancelled message.
        setCheckedKey(bookingId)
      })

    return () => controller.abort()
  }, [bookingId, isCustomer])

  const checking = Boolean(
    bookingId && isCustomer && checkedKey !== bookingId && !booking
  )

  if (checking) {
    return (
      <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Checking payment status…
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Confirming whether this booking has been paid.
        </p>
      </Card>
    )
  }

  if (booking?.paymentStatus === "paid") {
    return (
      <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-primary">
          <CheckCircle2 className="size-8" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Payment already completed
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          This booking has been paid and is now{" "}
          <span className="font-medium text-foreground">confirmed</span>. No
          further action is needed — the owner will prepare your rental.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button
            size="lg"
            render={<Link href="/dashboard/customer/rentals" />}
          >
            <CreditCard className="size-4" />
            View My Rentals
          </Button>
          <Button size="lg" variant="outline" render={<Link href="/equipment" />}>
            <ArrowLeft className="size-4" />
            Back to equipment
          </Button>
        </div>
      </Card>
    )
  }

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
