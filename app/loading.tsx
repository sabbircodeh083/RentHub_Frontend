import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="bg-blueprint flex min-h-svh flex-col items-center justify-center gap-4 px-4">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
        <Loader2 className="size-6 animate-spin" />
      </span>
      <p className="text-sm font-medium text-muted-foreground">
        Loading RentHub…
      </p>
    </div>
  )
}
