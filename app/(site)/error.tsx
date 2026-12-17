"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function SiteError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error("Public page failed to render:", error)
  }, [error])

  return (
    <section className="bg-blueprint flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
        Unexpected error
      </p>
      <h1 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        This page could not be loaded
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
        Something went wrong while loading this page. Try again, or return to
        the home page and continue browsing RentHub.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => retry()}>
          <RotateCcw className="size-4" />
          Try again
        </Button>
        <Button variant="outline" render={<Link href="/" />}>
          <Home className="size-4" />
          Back to home
        </Button>
      </div>
    </section>
  )
}
