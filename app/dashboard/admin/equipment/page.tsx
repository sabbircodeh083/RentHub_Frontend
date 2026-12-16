import type { Metadata } from "next"
import { AdminEquipment } from "@/components/dashboard/admin-equipment"

export const metadata: Metadata = {
  title: "All Equipment",
}

export default function AdminEquipmentPage() {
  return <AdminEquipment />
}
