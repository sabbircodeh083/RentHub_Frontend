import type { MetadataRoute } from "next"
import { API_URL } from "@/lib/api"
import { SITE_URL } from "@/lib/constants"
import type { Equipment, Paginated } from "@/lib/types"

export const revalidate = 3600

const STATIC_ROUTES: Array<{
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  priority: number
}> = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/equipment", changeFrequency: "daily", priority: 0.9 },
  { path: "/how-it-works", changeFrequency: "monthly", priority: 0.6 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/login", changeFrequency: "yearly", priority: 0.3 },
  { path: "/register", changeFrequency: "yearly", priority: 0.4 },
]

async function getEquipmentUrls(): Promise<MetadataRoute.Sitemap> {
  try {
    const response = await fetch(`${API_URL}/equipment?limit=100`, {
      next: { revalidate: 3600 },
    })

    if (!response.ok) return []

    const data = (await response.json()) as Paginated<Equipment>

    return data.items.map((item) => ({
      url: `${SITE_URL}/equipment/${item.id}`,
      lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))
  } catch {
    // The catalogue is optional in the sitemap — keep the static routes if the
    // API is unreachable while the sitemap is generated.
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  return [...staticEntries, ...(await getEquipmentUrls())]
}
