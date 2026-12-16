import type { Metadata } from "next"
import { AdminUsers } from "@/components/dashboard/admin-users"

export const metadata: Metadata = {
  title: "All Users",
}

export default function AdminUsersPage() {
  return <AdminUsers />
}
