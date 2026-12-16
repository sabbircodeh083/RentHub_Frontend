import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Compass, Home, LifeBuoy } from "lucide-react"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page Not Found",
}

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="bg-blueprint flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <p className="font-heading text-7xl font-bold tracking-tight text-primary sm:text-8xl">
          404
        </p>
        <span className="mt-4 flex size-12 items-center justify-center rounded-2xl border border-border bg-card text-primary shadow-sm">
          <Compass className="size-5" />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          This page could not be found
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
          The link may be broken, or the page may have been moved. Let&apos;s get
          you back to the equipment you are looking for.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button render={<Link href="/equipment" />}>
            Browse equipment
            <ArrowRight className="size-4" />
          </Button>
          <Button variant="outline" render={<Link href="/" />}>
            <Home className="size-4" />
            Back to home
          </Button>
          <Button variant="ghost" render={<Link href="/how-it-works" />}>
            <LifeBuoy className="size-4" />
            How it works
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
