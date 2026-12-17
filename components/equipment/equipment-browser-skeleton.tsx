import { Skeleton } from "@/components/ui/skeleton"

/** Placeholder layout shown while the catalogue's search and filters load. */
export function EquipmentBrowserSkeleton() {
  return (
    <div className="page-shell py-10 lg:py-14">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-10 w-full max-w-xl" />
        <Skeleton className="hidden h-10 w-28 lg:block" />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <Skeleton className="hidden h-[480px] rounded-2xl lg:block" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-96 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
