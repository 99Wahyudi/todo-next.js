import { Skeleton } from "@/components/ui/skeleton"

export default function BoardLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-border bg-card">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Skeleton className="size-9 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <Skeleton className="size-9 rounded-lg" />
        </div>
      </div>

      <div className="scrollbar-thin flex flex-1 gap-4 overflow-hidden px-4 py-6 sm:px-6">
        {Array.from({ length: 3 }).map((_, listIndex) => (
          <div
            key={listIndex}
            className="w-[280px] shrink-0 space-y-2 rounded-xl bg-muted p-2 sm:w-80"
          >
            <div className="flex items-center justify-between px-1 pt-1">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="size-7 rounded-md" />
            </div>
            {Array.from({ length: 3 }).map((_, cardIndex) => (
              <div
                key={cardIndex}
                className="space-y-3 rounded-lg border border-border bg-card p-3"
              >
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
