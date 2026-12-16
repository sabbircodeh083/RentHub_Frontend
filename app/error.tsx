"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error("Unexpected RentHub error:", error)
  }, [error])

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : null

  return (
    <div className="bg-blueprint flex min-h-svh flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
        <AlertTriangle className="size-7" />
      </span>
      <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
        Something went wrong
      </p>
      <h1 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        We hit an unexpected snag
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
        The page could not be loaded right now. This is usually temporary — try
        again, or head back to the home page while we sort it out.
      </p>
      {digest && (
        <p className="mt-3 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
          Error reference: {digest}
        </p>
      )}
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
    </div>
  )
}
