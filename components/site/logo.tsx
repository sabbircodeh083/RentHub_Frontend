import Link from "next/link"
import { Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

type LogoProps = {
  href?: string
  className?: string
  /** Hide the wordmark and render only the mark (used in compact layouts). */
  markOnly?: boolean
}

export function Logo({ href = "/", className, markOnly = false }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="RentHub home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
        <Wrench className="size-5" strokeWidth={2.5} />
      </span>
      {!markOnly && (
        <span className="font-heading text-xl font-bold tracking-tight text-foreground">
          RentHub
          <span className="ml-0.5 inline-block size-1.5 rounded-full bg-primary align-middle" />
        </span>
      )}
    </Link>
  )
}
