import type { Metadata } from "next"
import { OwnerEquipment } from "@/components/dashboard/owner-equipment"

export const metadata: Metadata = {
  title: "My Equipment",
}

export default function OwnerEquipmentPage() {
  return <OwnerEquipment />
}
