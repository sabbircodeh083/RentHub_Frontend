"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, BarChart3, CheckCircle2, PackagePlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion"

const PERKS = [
  "Free owner dashboard with earnings charts",
  "Admin-reviewed listings build customer trust",
  "Automatic availability checks prevent double bookings",
  "Paid securely through Stripe — no cash handling",
]

export function OwnerCtaSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="page-shell">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="bg-blueprint relative overflow-hidden rounded-3xl border border-primary/40 bg-primary/90 p-8 text-primary-foreground shadow-xl sm:p-12 lg:p-16"
        >
          <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-white/20 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide uppercase">
                <PackagePlus className="size-4" />
                For equipment owners
              </span>
              <h2 className="mt-5 max-w-xl text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
                Have equipment sitting idle? Turn it into income.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/80">
                List your tools, vehicles and gear on RentHub. Set your own
                daily, weekly or monthly rates and let verified customers book
                online while you track everything from one dashboard.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="h-11 bg-foreground px-5 text-sm text-background hover:bg-foreground/90"
                  render={<Link href="/register" />}
                >
                  Become an owner
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 border-primary-foreground/30 bg-transparent px-5 text-sm text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  render={<Link href="/how-it-works" />}
                >
                  See how it works
                </Button>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="space-y-3">
              {PERKS.map((perk) => (
                <div
                  key={perk}
                  className="flex items-start gap-3 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-sm"
                >
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                  <p className="text-sm leading-relaxed font-medium">{perk}</p>
                </div>
              ))}
              <div className="flex items-center gap-3 rounded-2xl bg-primary-foreground/95 p-4 text-foreground shadow-sm">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/20">
                  <BarChart3 className="size-5" />
                </span>
                <p className="text-sm leading-relaxed">
                  <span className="font-semibold">Owner analytics included.</span>{" "}
                  Track completed rentals and monthly earnings at a glance.
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
