"use client"

import { motion } from "framer-motion"
import {
  Activity,
  CalendarClock,
  LockKeyhole,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { SectionHeading } from "@/components/site/section-heading"
import { WHY_CHOOSE_US } from "@/lib/constants"
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion"

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  shield: ShieldCheck,
  wallet: Wallet,
  lock: LockKeyhole,
  calendar: CalendarClock,
  activity: Activity,
  trending: TrendingUp,
}

export function WhyChooseUsSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="page-shell">
        <SectionHeading
          eyebrow="Why RentHub"
          title="Renting equipment without the runaround"
          description="We handle verification, availability and payments so you can focus on getting the work done."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {WHY_CHOOSE_US.map((feature) => {
            const Icon = ICONS[feature.icon] ?? ShieldCheck

            return (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5.5" />
                </span>
                <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
