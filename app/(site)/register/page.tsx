import { Suspense } from "react"
import type { Metadata } from "next"
import { AuthSidePanel } from "@/components/auth/auth-side-panel"
import { RegisterForm } from "@/components/auth/register-form"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create a RentHub account as a customer to rent equipment or as an owner to list and earn from your equipment.",
}

function FormSkeleton() {
  return (
    <Card className="mx-auto w-full max-w-lg gap-4 p-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-72" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-11 w-full" />
    </Card>
  )
}

export default function RegisterPage() {
  return (
    <div className="page-shell grid w-full flex-1 items-center gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
      <div className="w-full">
        <Suspense fallback={<FormSkeleton />}>
          <RegisterForm />
        </Suspense>
      </div>
      <AuthSidePanel />
    </div>
  )
}
