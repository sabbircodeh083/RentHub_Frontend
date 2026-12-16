import { Suspense } from "react"
import type { Metadata } from "next"
import { AuthSidePanel } from "@/components/auth/auth-side-panel"
import { LoginForm } from "@/components/auth/login-form"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your RentHub account to book equipment, manage rentals or access your dashboard.",
}

function FormSkeleton() {
  return (
    <Card className="mx-auto w-full max-w-md gap-4 p-6">
      <Skeleton className="h-8 w-44" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-24 w-full" />
    </Card>
  )
}

export default function LoginPage() {
  return (
    <div className="page-shell grid w-full flex-1 items-center gap-10 py-10 lg:grid-cols-[1fr_1fr] lg:py-16">
      <div className="w-full">
        <Suspense fallback={<FormSkeleton />}>
          <LoginForm />
        </Suspense>
      </div>
      <AuthSidePanel />
    </div>
  )
}
