"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function EquipmentDetailsError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error("Equipment details failed to render:", error)
  }, [error])

  return (
    <div className="page-shell flex min-h-[60vh] items-center justify-center py-12">
      <Card className="w-full max-w-lg items-center gap-4 border-destructive/30 px-6 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-6" />
        </span>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Could not load this equipment
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Something went wrong while loading the listing. Try again, or head
          back to the catalogue to pick another item.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <Button onClick={() => retry()}>
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Button variant="outline" render={<Link href="/equipment" />}>
            <ArrowLeft className="size-4" />
            Back to catalogue
          </Button>
        </div>
      </Card>
    </div>
  )
}
