import { FeaturedEquipment } from "@/components/home/featured-equipment"
import { Hero } from "@/components/home/hero"
import { CategoriesSection } from "@/components/home/categories-section"
import { HowItWorksSection } from "@/components/home/how-it-works-section"
import { OwnerCtaSection } from "@/components/home/owner-cta-section"
import { ReviewsSection } from "@/components/home/reviews-section"
import { WhyChooseUsSection } from "@/components/home/why-choose-us-section"
import { API_URL } from "@/lib/api"
import type { Equipment } from "@/lib/types"

// Featured items change whenever an owner adds equipment or an admin approves
// it, so the home page is rendered per request.
export const dynamic = "force-dynamic"

async function getFeaturedEquipment(): Promise<Equipment[]> {
  try {
    const response = await fetch(`${API_URL}/equipment/featured?limit=6`, {
      cache: "no-store",
    })

    if (!response.ok) return []

    const data = await response.json()
    return Array.isArray(data) ? (data as Equipment[]) : []
  } catch {
    return []
  }
}

export default async function HomePage() {
  const featured = await getFeaturedEquipment()

  return (
    <>
      <Hero />
      <FeaturedEquipment items={featured.slice(0, 6)} />
      <CategoriesSection />
      <HowItWorksSection />
      <WhyChooseUsSection />
      <ReviewsSection />
      <OwnerCtaSection />
    </>
  )
}
