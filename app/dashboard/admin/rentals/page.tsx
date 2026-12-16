import type { Metadata } from "next"
import { AdminRentals } from "@/components/dashboard/admin-rentals"

export const metadata: Metadata = {
  title: "All Rentals",
}

export default function AdminRentalsPage() {
  return <AdminRentals />
}
