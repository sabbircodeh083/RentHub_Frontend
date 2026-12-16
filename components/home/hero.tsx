"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  HardHat,
  Laptop,
  PartyPopper,
  Search,
  ShieldCheck,
  Tractor,
  Truck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { fadeUp, staggerContainer } from "@/lib/motion"
import { cn } from "@/lib/utils"

const CATEGORY_TILES = [
  { label: "Construction", icon: HardHat, query: "Construction Equipment" },
  { label: "Photography", icon: Camera, query: "Photography Equipment" },
  { label: "Vehicles", icon: Truck, query: "Vehicles & Transportation" },
  { label: "Agriculture", icon: Tractor, query: "Agriculture Equipment" },
  { label: "Electronics", icon: Laptop, query: "Electronics" },
  { label: "Events", icon: PartyPopper, query: "Event Equipment" },
]

const STATS = [
  { value: "6", label: "Equipment categories" },
  { value: "24/7", label: "Online booking" },
  { value: "100%", label: "Admin-verified listings" },
]

export function Hero() {
  const router = useRouter()
  const [query, setQuery] = useState("")

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    router.push(
      trimmed ? `/equipment?search=${encodeURIComponent(trimmed)}` : "/equipment"
    )
  }

  return (
    <section className="bg-blueprint relative overflow-hidden border-b border-border/70">
      <div className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 size-80 rounded-full bg-primary/15 blur-3xl" />

      <div className="page-shell relative grid gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-start"
        >
          <motion.div
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur"
          >
            <BadgeCheck className="size-4 text-primary" />
            Verified owners · Secure Stripe payments
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="mt-6 max-w-2xl text-4xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            Rent the right equipment,{" "}
            <span className="relative inline-block">
              <span className="absolute inset-x-0 bottom-1.5 -z-0 h-3.5 -skew-x-6 rounded-sm bg-primary/70 sm:h-4" />
              <span className="relative z-10">right when you need it.</span>
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            From excavators and cameras to tractors and event stages — discover
            trusted local equipment, check real-time availability, and book in
            minutes on RentHub.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="h-11 px-5 text-sm" render={<Link href="/equipment" />}>
              Browse Equipment
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5 text-sm"
              render={<Link href="/register" />}
            >
              List Your Equipment
            </Button>
          </motion.div>

          <motion.form
            variants={fadeUp}
            onSubmit={handleSearch}
            className="mt-8 flex w-full max-w-xl items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm"
            role="search"
          >
            <Search className="ml-2 size-4.5 shrink-0 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search equipment, category or location..."
              aria-label="Search equipment"
              className="h-9 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" size="lg" className="h-9 px-4">
              Search
            </Button>
          </motion.form>

          <motion.dl
            variants={fadeUp}
            className="mt-8 grid w-full max-w-xl grid-cols-3 gap-4 border-t border-border/80 pt-6"
          >
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-xs leading-snug text-muted-foreground sm:text-sm">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="relative"
        >
          <motion.div
            variants={fadeUp}
            className="mb-5 flex items-center gap-2 text-sm font-medium text-muted-foreground"
          >
            <ShieldCheck className="size-4 text-primary" />
            Every listing is reviewed before it goes live
          </motion.div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {CATEGORY_TILES.map((tile, index) => {
              const Icon = tile.icon
              return (
                <motion.div key={tile.label} variants={fadeUp}>
                  <Link
                    href={`/equipment?category=${encodeURIComponent(tile.query)}`}
                    className={cn(
                      "group flex h-full flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/5",
                      index % 2 === 1 && "sm:translate-y-5 sm:hover:translate-y-4"
                    )}
                  >
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-5.5" />
                    </span>
                    <span>
                      <span className="block font-heading text-base font-semibold text-foreground">
                        {tile.label}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        Explore
                        <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </Link>
                </motion.div>
              )
            })}
          </div>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:mt-12"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/15">
              <ShieldCheck className="size-5 text-primary" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Protected by Stripe Checkout
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Pay securely online — your booking is confirmed the moment
                payment succeeds.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
