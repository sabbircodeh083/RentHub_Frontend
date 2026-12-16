"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowUpRight,
  Camera,
  HardHat,
  Laptop,
  PartyPopper,
  Tractor,
  Truck,
} from "lucide-react"
import { SectionHeading } from "@/components/site/section-heading"
import { CATEGORY_META, EQUIPMENT_CATEGORIES } from "@/lib/constants"
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion"

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Construction Equipment": HardHat,
  "Photography Equipment": Camera,
  "Vehicles & Transportation": Truck,
  "Agriculture Equipment": Tractor,
  Electronics: Laptop,
  "Event Equipment": PartyPopper,
}

export function CategoriesSection() {
  return (
    <section className="border-y border-border/70 bg-muted/40 py-16 sm:py-24">
      <div className="page-shell">
        <SectionHeading
          eyebrow="Browse by category"
          title="Find equipment for every job"
          description="Six focused categories covering the tools, vehicles and gear people rent most."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {EQUIPMENT_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category]
            const meta = CATEGORY_META[category]

            return (
              <motion.div key={category} variants={fadeUp} className="h-full">
                <Link
                  href={`/equipment?category=${encodeURIComponent(category)}`}
                  className="group flex h-full items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/5"
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" />
                  </span>
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-heading text-lg font-semibold text-foreground">
                        {meta?.short ?? category}
                      </span>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {meta?.description ?? category}
                    </span>
                  </span>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
