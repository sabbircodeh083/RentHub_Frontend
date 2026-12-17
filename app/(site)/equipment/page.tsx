import { Suspense } from "react"
import type { Metadata } from "next"
import { EquipmentBrowser } from "@/components/equipment/equipment-browser"
import { EquipmentBrowserSkeleton } from "@/components/equipment/equipment-browser-skeleton"

export const metadata: Metadata = {
  title: "All Equipment",
  description:
    "Browse every approved equipment listing on RentHub. Search by name, location or category and filter by rental type, price range and availability.",
}

export default function EquipmentPage() {
  return (
    <>
      <section className="bg-blueprint border-b border-border/70">
        <div className="page-shell py-10 sm:py-14">
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Catalogue
          </p>
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            All Equipment
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Search and filter verified equipment from local owners. Every
            listing is reviewed and approved by the RentHub team.
          </p>
        </div>
      </section>

      <Suspense fallback={<EquipmentBrowserSkeleton />}>
        <EquipmentBrowser />
      </Suspense>
    </>
  )
}
