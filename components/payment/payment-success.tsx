"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  ReceiptText,
  RefreshCw,
} from "lucide-react"
import { useSessionContext } from "@/components/session-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { apiFetch } from "@/lib/api"
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatRentalUnits,
  titleCase,
} from "@/lib/format"
import type { Booking, Payment } from "@/lib/types"

type VerifyResponse = {
  paid: boolean
  booking: Booking
  payment: Payment | null
}

type VerifyResult = {
  key: string
  status: "success" | "error"
  paid?: boolean
  booking?: Booking
  payment?: Payment | null
  message?: string
}

export function PaymentSuccess() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id") ?? ""
  const { user, isAuthenticated, isPending } = useSessionContext()
  const [retryKey, setRetryKey] = useState(0)
  const [autoChecks, setAutoChecks] = useState(0)
  const [result, setResult] = useState<VerifyResult | null>(null)

  const isCustomer = user?.role === "customer"
  const canVerify =
    !isPending && isAuthenticated && isCustomer && Boolean(sessionId)
  const requestKey = `${sessionId}#${retryKey}`
  const waitingForPayment =
    result?.key === requestKey &&
    result.status === "success" &&
    result.paid === false &&
    Boolean(result.booking)

  // Stripe can take a few seconds to mark a session as paid. Re-verify
  // automatically a handful of times so the "still processing" message clears
  // on its own once the payment succeeds.
  useEffect(() => {
    if (!waitingForPayment || autoChecks >= 5) return

    const timer = window.setTimeout(() => {
      setAutoChecks((count) => count + 1)
      setRetryKey((key) => key + 1)
    }, 2500)

    return () => window.clearTimeout(timer)
  }, [waitingForPayment, autoChecks])

  useEffect(() => {
    if (!canVerify) return

    const controller = new AbortController()
    const currentKey = `${sessionId}#${retryKey}`

    apiFetch<VerifyResponse>(
      `/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
      { signal: controller.signal }
    )
      .then((response) => {
        setResult({
          key: currentKey,
          status: "success",
          paid: response.paid,
          booking: response.booking,
          payment: response.payment,
        })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setResult({
          key: currentKey,
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "We could not verify your payment right now.",
        })
      })

    return () => controller.abort()
  }, [canVerify, sessionId, retryKey])

  if (isPending) {
    return <VerificationSkeleton />
  }

  if (!isAuthenticated) {
    const redirect = `/payment/success${sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ""}`
    return (
      <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
          <CreditCard className="size-6" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Sign in to confirm your payment
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Payment confirmation is linked to your RentHub customer account. Sign
          in to verify this checkout and see your booking.
        </p>
        <Button
          className="mt-2"
          render={
            <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} />
          }
        >
          Sign in to continue
          <ArrowRight className="size-4" />
        </Button>
      </Card>
    )
  }

  if (!sessionId) {
    return (
      <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Missing payment reference
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This page needs the Stripe checkout session id. If you completed a
          payment, check My Rentals for its status.
        </p>
        <Button
          className="mt-2"
          variant="outline"
          render={<Link href="/dashboard/customer/rentals" />}
        >
          <ArrowLeft className="size-4" />
          Go to My Rentals
        </Button>
      </Card>
    )
  }

  if (!isCustomer) {
    return (
      <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <AlertCircle className="size-6" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Customer payment confirmation
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This checkout belongs to a customer booking. Only the customer who
          booked the equipment can verify this payment.
        </p>
        <Button
          className="mt-2"
          variant="outline"
          render={<Link href="/dashboard" />}
        >
          Go to my dashboard
        </Button>
      </Card>
    )
  }

  if (!result || result.key !== requestKey) {
    return <VerificationSkeleton />
  }

  if (result.status === "error" || !result.booking) {
    return (
      <Card className="mx-auto w-full max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Could not verify payment
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          {result.message ?? "We could not verify your payment right now."}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setRetryKey((key) => key + 1)}
          >
            <RefreshCw className="size-4" />
            Try again
          </Button>
          <Button render={<Link href="/dashboard/customer/rentals" />}>
            Go to My Rentals
          </Button>
        </div>
      </Card>
    )
  }

  const { booking, payment, paid } = result

  if (!paid) {
    return (
      <Card className="mx-auto w-full max-w-2xl gap-4 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Clock className="size-6" />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">
              Payment is still processing
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Stripe has not marked this checkout as paid yet. This can take a
              moment.{" "}
              {autoChecks < 5
                ? "We are checking again automatically."
                : "Check again shortly or review My Rentals for updates."}
            </p>
          </div>
        </div>
        <BookingSummary booking={booking} payment={payment ?? null} />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setAutoChecks(0)
              setRetryKey((key) => key + 1)
            }}
          >
            <RefreshCw className="size-4" />
            Check again
          </Button>
          <Button render={<Link href="/dashboard/customer/rentals" />}>
            Go to My Rentals
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <Card className="items-center gap-3 px-6 py-8 text-center sm:py-10">
        <motion.span
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary"
        >
          <CheckCircle2 className="size-9" />
        </motion.span>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.35 }}
          className="space-y-2"
        >
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Payment successful!
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
            Your payment for{" "}
            <span className="font-medium text-foreground">
              {booking.equipmentName}
            </span>{" "}
            has been confirmed. The owner can now prepare your rental.
          </p>
        </motion.div>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Button size="lg" render={<Link href="/dashboard/customer/rentals" />}>
            View My Rentals
            <ArrowRight className="size-4" />
          </Button>
          <Button size="lg" variant="outline" render={<Link href="/equipment" />}>
            Browse more equipment
          </Button>
        </div>
      </Card>

      <BookingSummary booking={booking} payment={payment ?? null} />
    </div>
  )
}

function BookingSummary({
  booking,
  payment,
}: {
  booking: Booking
  payment: Payment | null
}) {
  const rows = [
    {
      icon: CalendarDays,
      label: "Rental period",
      value: `${formatDateOnly(booking.startDate)} → ${formatDateOnly(booking.endDate)} (${formatRentalUnits(booking.durationUnits, booking.rentalType)})`,
    },
    {
      icon: Package,
      label: "Quantity",
      value: `${booking.quantity} unit${booking.quantity === 1 ? "" : "s"} · ${booking.rentalType.toLowerCase()} rate ${formatCurrency(booking.rentalPrice)}`,
    },
    {
      icon: MapPin,
      label: "Delivery address",
      value: booking.deliveryAddress,
    },
    {
      icon: ReceiptText,
      label: "Booking reference",
      value: booking.id,
    },
  ]

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Booking summary
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{titleCase(booking.paymentStatus)}</Badge>
          <Badge variant="secondary">{titleCase(booking.bookingStatus)}</Badge>
        </div>
      </div>

      <div className="space-y-4 px-6 py-5">
        {rows.map((row) => {
          const Icon = row.icon
          return (
            <div key={row.label} className="flex items-start gap-3 text-sm">
              <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{row.label}</p>
                <p className="mt-0.5 font-medium break-words text-foreground">
                  {row.value}
                </p>
              </div>
            </div>
          )
        })}

        <Separator />

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Total paid</p>
            <p className="mt-0.5 font-heading text-3xl font-bold text-foreground">
              {formatCurrency(booking.totalAmount)}
            </p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            {payment?.transactionId && (
              <p className="break-all">
                Transaction:{" "}
                <span className="font-mono text-foreground">
                  {payment.transactionId}
                </span>
              </p>
            )}
            {booking.paidAt && (
              <p className="mt-1">Paid {formatDateTime(booking.paidAt)}</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

function VerificationSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4">
      <Card className="w-full items-center gap-3 px-6 py-10 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Verifying your payment…
        </h1>
        <p className="text-sm text-muted-foreground">
          Please wait while we confirm your booking with Stripe.
        </p>
      </Card>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}
