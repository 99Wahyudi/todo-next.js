import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { BoardMenu } from "@/components/workspace/board-menu"
import { buttonVariants } from "@/components/ui/button"

type BoardHeaderProps = {
  workspaceSlug: string
  boardId: string
  boardName: string
  listCount: number
  cardCount: number
}

export function BoardHeader({
  workspaceSlug,
  boardId,
  boardName,
  listCount,
  cardCount,
}: BoardHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={`/${workspaceSlug}`}
            aria-label="Back to boards"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <ArrowLeftIcon />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-xl font-semibold tracking-tight">
                {boardName}
              </h1>
              <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
                Board
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
              <span>
                {listCount} list{listCount === 1 ? "" : "s"}
              </span>
              <span className="text-border">•</span>
              <span>
                {cardCount} card{cardCount === 1 ? "" : "s"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <BoardMenu
            boardId={boardId}
            boardName={boardName}
            redirectAfterDelete={`/${workspaceSlug}`}
          />
        </div>
      </div>
    </header>
  )
}
