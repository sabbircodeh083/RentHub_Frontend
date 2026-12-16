import type { Metadata } from "next"
import { AddEquipmentPage } from "@/components/dashboard/add-equipment-page"

export const metadata: Metadata = {
  title: "Add Equipment",
}

export default function OwnerAddEquipmentPage() {
  return <AddEquipmentPage />
}
