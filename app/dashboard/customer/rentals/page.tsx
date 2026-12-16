import type { Metadata } from "next"
import { CustomerRentals } from "@/components/dashboard/customer-rentals"

export const metadata: Metadata = {
  title: "My Rentals",
}

export default function CustomerRentalsPage() {
  return <CustomerRentals />
}
