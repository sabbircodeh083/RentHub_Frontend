import type { ComponentType, ReactNode } from "react"
import { Card } from "@/components/ui/card"

type EmptyStateProps = {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card
      className={`flex flex-col items-center gap-3 border-dashed px-6 py-14 text-center ${className ?? ""}`}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Icon className="size-6" />
      </span>
      <h2 className="font-heading text-lg font-semibold text-foreground">
        {title}
      </h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-2">{action}</div>}
    </Card>
  )
}
