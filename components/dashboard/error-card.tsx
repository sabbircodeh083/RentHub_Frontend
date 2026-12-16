import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type ErrorCardProps = {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorCard({
  title = "Could not load data",
  message,
  onRetry,
}: ErrorCardProps) {
  return (
    <Card className="flex flex-col items-center gap-3 border-destructive/30 px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-6" />
      </span>
      <h2 className="font-heading text-lg font-semibold text-foreground">
        {title}
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-2" onClick={onRetry}>
          <RefreshCw className="size-4" />
          Try again
        </Button>
      )}
    </Card>
  )
}
