import type { Metadata } from "next"
import { OwnerRentals } from "@/components/dashboard/owner-rentals"

export const metadata: Metadata = {
  title: "My Equipment Rentals",
}

export default function OwnerRentalsPage() {
  return <OwnerRentals />
}
