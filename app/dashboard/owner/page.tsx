import type { Metadata } from "next"
import { OwnerOverview } from "@/components/dashboard/owner-overview"

export const metadata: Metadata = {
  title: "Owner Overview",
}

export default function OwnerDashboardPage() {
  return <OwnerOverview />
}
