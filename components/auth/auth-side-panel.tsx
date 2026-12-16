import { CalendarCheck, LockKeyhole, Quote, ShieldCheck, Star } from "lucide-react"

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Verified listings only",
    description:
      "Every piece of equipment is reviewed by our team before it appears in the catalogue.",
  },
  {
    icon: CalendarCheck,
    title: "Live availability checks",
    description:
      "Book dates with confidence — overlapping paid bookings are detected automatically.",
  },
  {
    icon: LockKeyhole,
    title: "Secure Stripe payments",
    description:
      "Pay by card through Stripe Checkout and track every payment in your dashboard.",
  },
]

export function AuthSidePanel() {
  return (
    <div className="relative hidden overflow-hidden rounded-3xl bg-foreground p-10 text-background lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute -top-24 -right-20 size-80 rounded-full bg-primary/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-16 size-72 rounded-full bg-primary/20 blur-3xl" />

      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-background/15 bg-background/5 px-3.5 py-1.5 text-xs font-semibold tracking-wide uppercase">
          <Star className="size-3.5 fill-primary text-primary" />
          RentHub marketplace
        </span>
        <h2 className="mt-6 max-w-md text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Rent smarter. List faster. Manage everything in one place.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-background/70">
          Join renters and equipment owners who use RentHub to book, pay and
          track rentals without phone calls or paperwork.
        </p>
      </div>

      <ul className="relative mt-10 space-y-4">
        {HIGHLIGHTS.map((highlight) => {
          const Icon = highlight.icon

          return (
            <li key={highlight.title} className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-heading text-sm font-semibold">
                  {highlight.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-background/70">
                  {highlight.description}
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      <figure className="relative mt-10 rounded-2xl border border-background/12 bg-background/5 p-5">
        <Quote className="size-5 text-primary" />
        <blockquote className="mt-3 text-sm leading-relaxed text-background/85">
          “We booked a full sound system and stage lighting for our conference
          in ten minutes. The owner delivered right on time.”
        </blockquote>
        <figcaption className="mt-3 text-xs text-background/60">
          Nusrat Jahan · Event planner, Dhaka
        </figcaption>
      </figure>
    </div>
  )
}
