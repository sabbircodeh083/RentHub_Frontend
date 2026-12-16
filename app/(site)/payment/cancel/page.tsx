import { Suspense } from "react"
import type { Metadata } from "next"
import { PaymentCancel } from "@/components/payment/payment-cancel"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description:
    "Your RentHub checkout was cancelled. Your booking is saved as pending so you can pay later.",
}

function CancelFallback() {
  return (
    <Card className="mx-auto w-full max-w-lg items-center gap-3 px-6 py-12">
      <Skeleton className="size-14 rounded-full" />
      <Skeleton className="h-8 w-52" />
      <Skeleton className="h-4 w-72" />
      <Skeleton className="h-10 w-56" />
    </Card>
  )
}

export default function PaymentCancelPage() {
  return (
    <div className="page-shell w-full flex-1 py-12 sm:py-16">
      <Suspense fallback={<CancelFallback />}>
        <PaymentCancel />
      </Suspense>
    </div>
  )
}
