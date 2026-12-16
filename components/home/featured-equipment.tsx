"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, PackageOpen } from "lucide-react"
import { EquipmentCard } from "@/components/equipment/equipment-card"
import { SectionHeading } from "@/components/site/section-heading"
import { Button } from "@/components/ui/button"
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion"
import type { Equipment } from "@/lib/types"

export function FeaturedEquipment({ items }: { items: Equipment[] }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="page-shell">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="Featured equipment"
            title="Popular gear, ready to rent"
            description="Hand-picked listings from verified owners — six of the latest approved items on RentHub."
          />
          <Button variant="outline" size="lg" render={<Link href="/equipment" />}>
            View all equipment
            <ArrowRight className="size-4" />
          </Button>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.length > 0 ? (
            items.map((item) => (
              <motion.div key={item.id} variants={fadeUp} className="h-full">
                <EquipmentCard equipment={item} />
              </motion.div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/15">
                <PackageOpen className="size-6 text-primary" />
              </span>
              <p className="font-heading text-lg font-semibold text-foreground">
                New equipment is on its way
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Approved listings will appear here as soon as owners publish
                them. In the meantime, browse the full catalogue.
              </p>
              <Button className="mt-2" render={<Link href="/equipment" />}>
                Explore all equipment
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
