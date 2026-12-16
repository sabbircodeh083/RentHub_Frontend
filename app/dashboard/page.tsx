"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardContentSkeleton } from "@/components/dashboard/dashboard-loader"
import { useSessionContext } from "@/components/session-provider"
import { dashboardHome } from "@/lib/roles"

/**
 * `/dashboard` has no content of its own — it sends each signed-in user to
 * the workspace that matches their role.
 */
export default function DashboardIndexPage() {
  const router = useRouter()
  const { user, isPending, isAuthenticated } = useSessionContext()

  useEffect(() => {
    if (isPending) return

    if (!isAuthenticated) {
      router.replace("/login?redirect=%2Fdashboard")
      return
    }

    router.replace(dashboardHome(user?.role))
  }, [isPending, isAuthenticated, user?.role, router])

  return <DashboardContentSkeleton />
}
