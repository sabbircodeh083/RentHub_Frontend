"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  PackagePlus,
  Send,
  ShieldCheck,
  Wallet,
} from "lucide-react"
import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

const TIPS = [
  {
    icon: Camera,
    title: "Use a clear photo",
    description:
      "Well-lit photos showing the whole item help customers trust the listing.",
  },
  {
    icon: FileText,
    title: "Describe it thoroughly",
    description:
      "Mention what is included, typical use cases and any accessories.",
  },
  {
    icon: Wallet,
    title: "Price competitively",
    description:
      "Pick a daily, weekly or monthly rate that matches the local market.",
  },
  {
    icon: ClipboardCheck,
    title: "Write clear terms",
    description:
      "Set expectations for delivery, pickup, fuel and return condition.",
  },
]

const STEPS = [
  "You submit the equipment details",
  "Listing is saved with Pending status",
  "An admin reviews and approves it",
  "It goes live on the home page and catalogue",
]

export function AddEquipmentPage() {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Equipment"
        description="List a new item for rent. Provide accurate details and a clear photo — approved listings appear in the public catalogue."
        actions={
          <Button variant="outline" render={<Link href="/dashboard/owner/equipment" />}>
            My Equipment
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <Card className="p-5 sm:p-6">
          <EquipmentForm
            variant="create"
            onSuccess={() => router.push("/dashboard/owner/equipment")}
          />
        </Card>

        <aside className="space-y-6">
          <Card className="gap-4 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <BadgeCheck className="size-4.5 text-primary" />
              Tips for a quick approval
            </h2>
            <ul className="space-y-4">
              {TIPS.map((tip) => {
                const Icon = tip.icon
                return (
                  <li key={tip.title} className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-foreground">
                      <Icon className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {tip.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {tip.description}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card className="gap-4 border-primary/30 bg-primary/5 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <ShieldCheck className="size-4.5 text-primary" />
              How approval works
            </h2>
            <ol className="space-y-3">
              {STEPS.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-sm text-muted-foreground"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background text-xs font-semibold text-foreground shadow-sm">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-muted-foreground">
              {STEPS.length > 0 ? (
                <Send className="mt-0.5 size-3.5 shrink-0 text-primary" />
              ) : (
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
              )}
              <span>
                If you edit an approved listing later, it returns to Pending for
                re-approval.
              </span>
            </div>
            <Button
              variant="outline"
              className="w-full"
              render={<Link href="/how-it-works" />}
            >
              <PackagePlus className="size-4" />
              Learn how RentHub works
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  )
}
