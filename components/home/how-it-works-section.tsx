"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, CalendarCheck, CreditCard, Search, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { HOW_IT_WORKS } from "@/lib/constants"
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion"

const STEP_ICONS = [Search, CalendarCheck, CreditCard, Truck]

export function HowItWorksSection() {
  return (
    <section className="bg-foreground py-16 text-background sm:py-24">
      <div className="page-shell">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              How it works
            </p>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              From search to site in four simple steps
            </h2>
            <p className="mt-3 text-base leading-relaxed text-background/70">
              No phone tag, no guesswork. RentHub keeps availability, pricing
              and payment in one transparent flow.
            </p>
          </div>
          <Button
            size="lg"
            variant="secondary"
            className="bg-primary text-primary-foreground hover:bg-primary/85"
            render={<Link href="/equipment" />}
          >
            Start browsing
            <ArrowRight className="size-4" />
          </Button>
        </div>

        <motion.ol
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {HOW_IT_WORKS.map((step, index) => {
            const Icon = STEP_ICONS[index]

            return (
              <motion.li
                key={step.title}
                variants={fadeUp}
                className="relative flex h-full flex-col rounded-2xl border border-background/12 bg-background/5 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Icon className="size-5.5" />
                  </span>
                  <span className="font-heading text-4xl font-bold text-background/15">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-background/70">
                  {step.description}
                </p>
              </motion.li>
            )
          })}
        </motion.ol>
      </div>
    </section>
  )
}
