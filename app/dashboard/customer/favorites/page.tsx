import type { Metadata } from "next"
import { CustomerFavorites } from "@/components/dashboard/customer-favorites"

export const metadata: Metadata = {
  title: "Favorites",
}

export default function CustomerFavoritesPage() {
  return <CustomerFavorites />
}
