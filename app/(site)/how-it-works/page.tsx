import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  PackagePlus,
  Search,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react"
import { SectionHeading } from "@/components/site/section-heading"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { HOW_IT_WORKS } from "@/lib/constants"

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Learn how RentHub works for customers and equipment owners — from searching and booking to secure Stripe payments and rental management.",
}

const STEP_ICONS = [Search, CalendarCheck, CreditCard, Truck]

const STEP_DETAILS = [
  [
    "Search by equipment name, location or category.",
    "Filter by rental type, price range and availability.",
    "Open any listing to check specs, terms and owner details.",
  ],
  [
    "Choose your start and end dates, quantity and delivery address.",
    "RentHub checks live availability and calculates the total automatically.",
    "Daily, weekly and monthly rates are applied transparently.",
  ],
  [
    "Complete payment on Stripe's secure checkout page.",
    "Your booking is confirmed and marked paid the moment payment succeeds.",
    "Every payment is recorded on your dashboard for your records.",
  ],
  [
    "Collect the equipment from the owner or arrange delivery.",
    "Track status from confirmed to active while you use it.",
    "Return it on the agreed date and the rental is marked completed.",
  ],
]

const CUSTOMER_STEPS = [
  "Create a free customer account with email or Google.",
  "Browse approved equipment and save your favorites.",
  "Book with a live availability check and pay securely via Stripe.",
  "Track payment and booking status from My Rentals.",
]

const OWNER_STEPS = [
  "Sign up as an equipment owner and complete your profile.",
  "Add equipment with photos uploaded to imgbb and set your rates.",
  "Wait for admin approval — new listings start as Pending.",
  "Manage bookings, transition rentals and follow your monthly earnings.",
]

const FAQS = [
  {
    question: "How is the rental total calculated?",
    answer:
      "The rental duration is calculated from your start and end dates, rounded up to whole days, weeks or months depending on the equipment's rental type. That duration is multiplied by the rental price and the quantity you requested.",
  },
  {
    question: "What happens if equipment is already booked for my dates?",
    answer:
      "RentHub checks overlapping paid bookings before confirming. If the remaining available quantity is lower than you requested, the booking is rejected with a clear message so you can pick different dates or a smaller quantity.",
  },
  {
    question: "How do payments work?",
    answer:
      "Payments are processed securely through Stripe Checkout. Your booking is created as pending and unpaid, then becomes paid and confirmed as soon as Stripe confirms the payment. The payment is stored in RentHub's payments collection.",
  },
  {
    question: "Who can list equipment?",
    answer:
      "Any account registered as an Equipment Owner can list equipment. All listings start as Pending and must be approved by an admin before they appear in the public catalogue.",
  },
  {
    question: "Can I cancel a booking?",
    answer:
      "Customers can cancel pending or confirmed bookings before the rental starts. Owners can cancel requests and active rentals from their dashboard. Cancelling releases the dates for other customers.",
  },
  {
    question: "What happens when my rental period ends?",
    answer:
      "RentHub automatically completes expired active rentals on a daily schedule. Owners can also mark a rental as completed as soon as the equipment is returned.",
  },
]

export default function HowItWorksPage() {
  return (
    <>
      <section className="bg-blueprint relative overflow-hidden border-b border-border/70">
        <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="page-shell relative py-16 text-center sm:py-20 lg:py-24">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            <BadgeCheck className="size-4 text-primary" />
            How RentHub works
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-5xl">
            From search to site in four simple steps
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            RentHub keeps availability, pricing and payment in one transparent
            flow for both customers and equipment owners.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" render={<Link href="/equipment" />}>
              Find equipment
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/register" />}
            >
              <PackagePlus className="size-4" />
              List your equipment
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="page-shell">
          <SectionHeading
            eyebrow="The rental journey"
            title="A clear path from booking to return"
            description="Here is exactly what happens at every stage of a rental on RentHub."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {HOW_IT_WORKS.map((step, index) => {
              const Icon = STEP_ICONS[index]
              return (
                <Card key={step.title} className="gap-4 p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="size-6" />
                    </span>
                    <span className="font-heading text-4xl font-bold text-primary/25">
                      0{index + 1}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                  <ul className="space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                    {STEP_DETAILS[index].map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-muted/30 py-16 sm:py-24">
        <div className="page-shell grid gap-6 lg:grid-cols-2">
          <Card className="gap-5 p-6 sm:p-8">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Search className="size-6" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                For customers
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
                Rent what you need, when you need it
              </h2>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {CUSTOMER_STEPS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button
              className="self-start"
              render={<Link href="/equipment" />}
            >
              Browse all equipment
              <ArrowRight className="size-4" />
            </Button>
          </Card>

          <Card className="gap-5 p-6 sm:p-8">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Wallet className="size-6" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                For owners
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
                Turn idle equipment into steady income
              </h2>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {OWNER_STEPS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Button
              variant="outline"
              className="self-start"
              render={<Link href="/register" />}
            >
              Become an owner
              <ArrowRight className="size-4" />
            </Button>
          </Card>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Good to know"
            title="Frequently asked questions"
            description="Quick answers about pricing, availability, payments and managing your rentals."
          />
          <div className="mx-auto mt-12 max-w-3xl space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-border bg-card px-5 py-4 shadow-sm open:border-primary/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-semibold text-foreground outline-none focus-visible:underline">
                  {faq.question}
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-transform group-open:rotate-45">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                      className="size-3.5"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-24">
        <div className="page-shell">
          <div className="bg-blueprint relative overflow-hidden rounded-3xl border border-border px-6 py-12 text-center sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                <ShieldCheck className="size-6" />
              </span>
              <h2 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Ready to make your first booking?
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Create a free account and book verified equipment with secure
                Stripe payments today.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Button size="lg" render={<Link href="/register" />}>
                  Get started
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={<Link href="/about" />}
                >
                  About RentHub
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
