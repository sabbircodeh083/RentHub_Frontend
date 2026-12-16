import { Suspense } from "react"
import type { Metadata } from "next"
import { PaymentSuccess } from "@/components/payment/payment-success"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Payment Successful",
  description: "Your RentHub booking payment has been confirmed.",
}

function SuccessFallback() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Card className="items-center gap-3 px-6 py-10">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
      </Card>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <div className="page-shell w-full flex-1 py-12 sm:py-16">
      <Suspense fallback={<SuccessFallback />}>
        <PaymentSuccess />
      </Suspense>
    </div>
  )
}
