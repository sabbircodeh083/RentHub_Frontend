import type { UserRole } from "@/lib/types"

/** Default dashboard landing page for a role. */
export function dashboardHome(role: UserRole | string | undefined | null) {
  if (role === "owner") return "/dashboard/owner"
  if (role === "admin") return "/dashboard/admin"
  return "/dashboard/customer/rentals"
}

/** Human label for a role. */
export function roleLabel(role: UserRole | string | undefined | null) {
  if (role === "owner") return "Owner"
  if (role === "admin") return "Admin"
  return "Customer"
}
