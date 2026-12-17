"use client"

import { useEffect } from "react"
import { ErrorCard } from "@/components/dashboard/error-card"

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error("Dashboard view failed to render:", error)
  }, [error])

  return (
    <div className="py-10">
      <ErrorCard
        title="This dashboard view hit an unexpected error"
        message="Your data is safe. Try loading this view again, or switch to another section from the sidebar while we recover."
        onRetry={() => retry()}
      />
    </div>
  )
}
