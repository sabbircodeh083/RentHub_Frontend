"use client"

import { useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Loader2,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api"
import {
  addDays,
  calculateRentalUnits,
  calculateTotalAmount,
  formatCurrency,
  formatRentalUnits,
  todayDhaka,
} from "@/lib/format"
import type { Booking, Equipment } from "@/lib/types"

type BookingDialogProps = {
  equipment: Equipment
  open: boolean
  onOpenChange: (open: boolean) => void
  userPhone?: string
  userAddress?: string
}

export function BookingDialog({
  equipment,
  open,
  onOpenChange,
  userPhone,
  userAddress,
}: BookingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] gap-0 overflow-y-auto p-0 sm:max-w-lg">
        <BookingForm
          equipment={equipment}
          userPhone={userPhone}
          userAddress={userAddress}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function BookingForm({
  equipment,
  userPhone,
  userAddress,
  onClose,
}: {
  equipment: Equipment
  userPhone?: string
  userAddress?: string
  onClose: () => void
}) {
  const today = todayDhaka()
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(addDays(today, 2))
  const [quantity, setQuantity] = useState("1")
  const [contactNumber, setContactNumber] = useState(userPhone ?? "")
  const [deliveryAddress, setDeliveryAddress] = useState(userAddress ?? "")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null)

  const parsedQuantity = Number.parseInt(quantity, 10) || 0
  const units = calculateRentalUnits(
    startDate,
    endDate,
    equipment.rentalType
  )
  const total = calculateTotalAmount(
    equipment.rentalPrice,
    units,
    parsedQuantity
  )
  const locked = pendingBookingId !== null

  function handleStartDateChange(value: string) {
    setStartDate(value)
    if (value && endDate < value) {
      setEndDate(value)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!startDate || !endDate) {
      setError("Choose both a start date and an end date.")
      return
    }

    if (startDate < today) {
      setError("The rental start date cannot be in the past.")
      return
    }

    if (endDate < startDate) {
      setError("The rental end date must be on or after the start date.")
      return
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError("Quantity must be a whole number of at least 1.")
      return
    }

    if (parsedQuantity > equipment.availableQuantity) {
      setError(
        `Only ${equipment.availableQuantity} unit${equipment.availableQuantity === 1 ? " is" : "s are"} available for this listing.`
      )
      return
    }

    if (contactNumber.trim().length < 6) {
      setError("Enter a valid contact number (at least 6 characters).")
      return
    }

    if (deliveryAddress.trim().length < 5) {
      setError("Enter a complete delivery address.")
      return
    }

    setSubmitting(true)

    try {
      let bookingId = pendingBookingId

      if (!bookingId) {
        const created = await apiFetch<{ booking: Booking }>("/bookings", {
          method: "POST",
          body: {
            equipmentId: equipment.id,
            startDate,
            endDate,
            quantity: parsedQuantity,
            contactNumber: contactNumber.trim(),
            deliveryAddress: deliveryAddress.trim(),
            notes: notes.trim(),
          },
        })

        bookingId = created.booking.id
        setPendingBookingId(bookingId)
      }

      const checkout = await apiFetch<{ url: string; sessionId: string }>(
        "/payments/checkout",
        {
          method: "POST",
          body: { bookingId },
        }
      )

      if (!checkout.url) {
        throw new Error("Stripe did not return a checkout URL.")
      }

      // Leave the SPA for Stripe's hosted checkout page.
      window.location.assign(checkout.url)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not start checkout. Please try again."
      )
      setSubmitting(false)
    }
  }

  return (
    <>
      <DialogHeader className="border-b border-border px-6 pt-6 pb-4">
        <DialogTitle className="font-heading text-lg font-semibold">
          Book {equipment.name}
        </DialogTitle>
        <DialogDescription>
          Choose your rental dates and delivery details. You will pay securely
          on Stripe Checkout.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
        {pendingBookingId && (
          <div className="flex items-start gap-2.5 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">
                Your booking has been created and is awaiting payment.
              </p>
              <p className="mt-1 text-muted-foreground">
                Use the button below to retry checkout, or pay later from{" "}
                <Link
                  href="/dashboard/customer/rentals"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  My Rentals
                </Link>
                .
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="booking-start-date">
              <CalendarDays className="size-3.5" />
              Start date
            </Label>
            <Input
              id="booking-start-date"
              type="date"
              value={startDate}
              min={today}
              disabled={locked || submitting}
              onChange={(event) => handleStartDateChange(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-end-date">
              <CalendarDays className="size-3.5" />
              End date
            </Label>
            <Input
              id="booking-end-date"
              type="date"
              value={endDate}
              min={startDate || today}
              disabled={locked || submitting}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
          <div className="space-y-2">
            <Label htmlFor="booking-quantity">Quantity</Label>
            <Input
              id="booking-quantity"
              type="number"
              min={1}
              max={equipment.availableQuantity}
              step={1}
              value={quantity}
              disabled={locked || submitting}
              onChange={(event) => setQuantity(event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="booking-contact">Contact number</Label>
            <Input
              id="booking-contact"
              type="tel"
              value={contactNumber}
              disabled={locked || submitting}
              onChange={(event) => setContactNumber(event.target.value)}
              placeholder="+880 17XX-XXXXXX"
              required
            />
          </div>
        </div>

        <p className="-mt-2 text-xs text-muted-foreground">
          {equipment.availableQuantity} unit
          {equipment.availableQuantity === 1 ? "" : "s"} listed · availability
          is confirmed when you submit.
        </p>

        <div className="space-y-2">
          <Label htmlFor="booking-address">Delivery address</Label>
          <Input
            id="booking-address"
            value={deliveryAddress}
            disabled={locked || submitting}
            onChange={(event) => setDeliveryAddress(event.target.value)}
            placeholder="House, road, area, city"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="booking-notes">
            Notes <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="booking-notes"
            value={notes}
            disabled={locked || submitting}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Delivery instructions, preferred handover time, special requirements..."
            rows={3}
            maxLength={1000}
          />
        </div>

        <div className="space-y-2.5 rounded-xl border border-border bg-muted/50 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Rate</span>
            <span className="font-medium text-foreground">
              {formatCurrency(equipment.rentalPrice)} /{" "}
              {equipment.rentalType.toLowerCase()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-medium text-foreground">
              {units > 0
                ? formatRentalUnits(units, equipment.rentalType)
                : "Select valid dates"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Quantity</span>
            <span className="font-medium text-foreground">
              {parsedQuantity > 0 ? `${parsedQuantity} unit${parsedQuantity === 1 ? "" : "s"}` : "—"}
            </span>
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-3">
            <span className="font-medium text-foreground">Estimated total</span>
            <span className="font-heading text-xl font-bold text-foreground">
              {formatCurrency(total)}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Duration is inclusive of both dates and billed per{" "}
            {equipment.rentalType.toLowerCase()} period. The server recalculates
            the final total.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onClose}
            disabled={submitting}
          >
            {pendingBookingId ? "Close" : "Cancel"}
          </Button>
          <Button type="submit" size="lg" disabled={submitting || units <= 0}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Redirecting to Stripe…
              </>
            ) : (
              <>
                <CreditCard className="size-4" />
                {pendingBookingId
                  ? "Retry payment"
                  : `Pay ${formatCurrency(total)}`}
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  )
}
