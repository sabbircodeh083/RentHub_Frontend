import type { Metadata } from "next"
import Link from "next/link"
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  HardHat,
  Laptop,
  LockKeyhole,
  PartyPopper,
  ShieldCheck,
  TrendingUp,
  Truck,
  Tractor,
  Wallet,
  Camera,
} from "lucide-react"
import { SectionHeading } from "@/components/site/section-heading"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  CATEGORY_META,
  EQUIPMENT_CATEGORIES,
  WHY_CHOOSE_US,
} from "@/lib/constants"

export const metadata: Metadata = {
  title: "About",
  description:
    "RentHub is an equipment rental marketplace connecting customers with verified local owners across construction, photography, agriculture, vehicles, electronics and events.",
}

const FEATURE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  shield: ShieldCheck,
  wallet: Wallet,
  lock: LockKeyhole,
  calendar: CalendarClock,
  activity: Activity,
  trending: TrendingUp,
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "Construction Equipment": HardHat,
  "Photography Equipment": Camera,
  "Vehicles & Transportation": Truck,
  "Agriculture Equipment": Tractor,
  Electronics: Laptop,
  "Event Equipment": PartyPopper,
}

const STATS = [
  { value: "4+", label: "Local equipment owners" },
  { value: "6", label: "Equipment categories" },
  { value: "24/7", label: "Online booking & payment" },
  { value: "100%", label: "Admin-reviewed listings" },
]

export default function AboutPage() {
  return (
    <>
      <section className="bg-blueprint relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="page-shell relative py-16 sm:py-20 lg:py-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            <BadgeCheck className="size-4 text-primary" />
            About RentHub
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-5xl">
            Making equipment rental{" "}
            <span className="text-primary">simple, local and trustworthy.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            RentHub is a marketplace that connects people who need equipment
            with verified owners nearby. From excavators and tractors to cameras,
            stages and laptops — find it, book it, pay securely and get back to
            work.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" render={<Link href="/equipment" />}>
              Browse equipment
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/register" />}
            >
              List your equipment
            </Button>
          </div>
        </div>
      </section>

      <section className="border-b border-border/70 py-14 sm:py-16">
        <div className="page-shell grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <Card key={stat.label} className="gap-1.5 p-5">
              <p className="font-heading text-3xl font-bold tracking-tight text-foreground">
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="page-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Our story
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Idle equipment on one side, urgent jobs on the other
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                Owners often have expensive machinery sitting unused between
                jobs, while customers waste days calling rental shops to compare
                prices, check availability and arrange delivery. RentHub closes
                that gap with one shared platform.
              </p>
              <p>
                Every listing is reviewed by our admin team before it goes live.
                Customers see clear daily, weekly and monthly pricing, live
                availability and a transparent total before paying through
                Stripe. Owners get a dashboard to manage listings, bookings and
                earnings — all in one place.
              </p>
            </div>
          </div>

          <Card className="gap-5 p-6 sm:p-8">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              What you can do on RentHub
            </h3>
            <ul className="space-y-4 text-sm">
              {[
                {
                  title: "For customers",
                  body: "Search and filter equipment, save favorites, book with live availability checks, pay through Stripe Checkout and track every rental from one dashboard.",
                },
                {
                  title: "For owners",
                  body: "List equipment with photos, set flexible rental rates, handle booking requests from confirmed to completed, and watch monthly earnings grow.",
                },
                {
                  title: "For admins",
                  body: "Approve or reject listings, manage user roles, monitor every booking and payment, and track platform revenue at a glance.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <BadgeCheck className="size-4" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="mt-1 leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section className="border-y border-border/70 bg-muted/30 py-16 sm:py-24">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Categories"
            title="Equipment for every kind of work"
            description="Six focused categories cover the gear local businesses and individuals rent most."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EQUIPMENT_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category] ?? HardHat
              return (
                <Link
                  key={category}
                  href={`/equipment?category=${encodeURIComponent(category)}`}
                  className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-foreground">
                      {CATEGORY_META[category]?.short ?? category}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {CATEGORY_META[category]?.description}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Why RentHub"
            title="Built on verification, clarity and security"
            description="Every part of the booking flow is designed to remove friction and build trust between customers and owners."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((feature) => {
              const Icon = FEATURE_ICONS[feature.icon] ?? ShieldCheck
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 font-heading text-lg font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-24">
        <div className="page-shell">
          <div className="bg-blueprint relative overflow-hidden rounded-3xl border border-border px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Ready to rent or start earning?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Create a free account as a customer or equipment owner and book
                your first rental in minutes.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Button size="lg" render={<Link href="/register" />}>
                  Create an account
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={<Link href="/how-it-works" />}
                >
                  How it works
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
