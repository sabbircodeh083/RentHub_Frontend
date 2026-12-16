import type { Metadata } from "next"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | RentHub Dashboard",
  },
  description:
    "Manage your RentHub rentals, equipment listings, favorites and account.",
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <DashboardShell>{children}</DashboardShell>
}
