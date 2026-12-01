import type { ReactNode } from "react"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  ArrowUpRightIcon,
  LayoutGridIcon,
  ListIcon,
  SquareKanbanIcon,
} from "lucide-react"

import { CreateBoardDialog } from "@/components/board/create-board-dialog"
import { BoardMenu } from "@/components/workspace/board-menu"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { formatRelativeTime, getBoardAccent } from "@/lib/format"
import { requireWorkspaceBySlug } from "@/lib/permissions"

type WorkspacePageProps = {
  params: Promise<{ workspaceSlug: string }>
}

export default async function WorkspacePage({ params }: WorkspacePageProps) {
  const { workspaceSlug } = await params
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login")
  }

  const workspace = await requireWorkspaceBySlug(
    session.user.id,
    workspaceSlug
  ).catch(() => null)

  if (!workspace) {
    notFound()
  }

  const boards = await db.board.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { lists: true } },
      lists: { select: { _count: { select: { cards: true } } } },
    },
  })

  const totalLists = boards.reduce(
    (total, board) => total + board._count.lists,
    0
  )
  const totalCards = boards.reduce(
    (total, board) =>
      total +
      board.lists.reduce((sum, list) => sum + list._count.cards, 0),
    0
  )
  const lastUpdated = boards[0]?.updatedAt

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{workspace.name}</span>
            <span className="text-border">•</span>
            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
              Workspace active
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Boards</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Plan work across boards, lists, and cards.
          </p>
        </div>
        <CreateBoardDialog workspaceSlug={workspace.slug} />
      </div>

      <section className="grid gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={<LayoutGridIcon className="size-4" />}
          label="Total boards"
          value={String(boards.length)}
          hint="Active projects"
        />
        <Stat
          icon={<ListIcon className="size-4" />}
          label="Total lists"
          value={String(totalLists)}
          hint="Across all boards"
        />
        <Stat
          icon={<SquareKanbanIcon className="size-4" />}
          label="Total cards"
          value={String(totalCards)}
          hint="Work items in flight"
        />
        <Stat
          icon={<ArrowUpRightIcon className="size-4" />}
          label="Last updated"
          value={lastUpdated ? formatRelativeTime(lastUpdated) : "No activity"}
          hint="Most recent board change"
        />
      </section>

      {boards.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <LayoutGridIcon className="size-5" />
          </span>
          <h2 className="mt-4 text-base font-semibold">No boards yet</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Create your first board to start organizing lists and cards.
          </p>
          <div className="mt-5">
            <CreateBoardDialog workspaceSlug={workspace.slug} />
          </div>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {boards.map((board) => {
            const cardCount = board.lists.reduce(
              (sum, list) => sum + list._count.cards,
              0
            )

            return (
              <li key={board.id}>
                <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1.5"
                    style={{ backgroundColor: getBoardAccent(board.id) }}
                  />
                  <Link
                    href={`/${workspace.slug}/boards/${board.id}`}
                    className="absolute inset-0 z-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    aria-label={`Open board ${board.name}`}
                  />
                  <div className="pointer-events-none relative z-10 flex items-start justify-between gap-3 pt-1">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold transition-colors group-hover:text-primary">
                        {board.name}
                      </h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {board._count.lists} list
                        {board._count.lists === 1 ? "" : "s"} · {cardCount} card
                        {cardCount === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="pointer-events-auto relative z-20">
                      <BoardMenu boardId={board.id} boardName={board.name} />
                    </div>
                  </div>

                  <div className="pointer-events-none relative z-10 mt-10 flex items-center justify-between border-t border-border/70 pt-3">
                    <span className="text-xs text-muted-foreground">
                      Updated {formatRelativeTime(board.updatedAt)}
                    </span>
                    <ArrowUpRightIcon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                </div>
              </li>
            )
          })}
          <li>
            <CreateBoardDialog
              workspaceSlug={workspace.slug}
              triggerVariant="tile"
            />
          </li>
        </ul>
      )}
    </div>
  )
}

type StatProps = {
  icon: ReactNode
  label: string
  value: string
  hint: string
}

function Stat({ icon, label, value, hint }: StatProps) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-muted/40 p-3">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[11px] font-medium tracking-wider uppercase">
          {label}
        </span>
      </div>
      <span className="mt-1 text-xl font-semibold tracking-tight">{value}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </div>
  )
}
