import { notFound, redirect } from "next/navigation"

import { BoardCanvas } from "@/components/board/board-canvas"
import { BoardHeader } from "@/components/board/board-header"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"

type BoardPageProps = {
  params: Promise<{ workspaceSlug: string; boardId: string }>
}

export default async function BoardPage({ params }: BoardPageProps) {
  const { workspaceSlug, boardId } = await params
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login")
  }

  const board = await db.board.findFirst({
    where: {
      id: boardId,
      workspace: {
        slug: workspaceSlug,
        memberships: { some: { userId: session.user.id } },
      },
    },
    include: {
      workspace: true,
      lists: {
        orderBy: [{ position: "asc" }, { id: "asc" }],
        include: {
          cards: {
            orderBy: [{ position: "asc" }, { id: "asc" }],
          },
        },
      },
    },
  })

  if (!board) {
    notFound()
  }

  const lists = board.lists.map((list) => ({
    ...list,
    cards: list.cards.map((card) => ({
      id: card.id,
      title: card.title,
      description: card.description,
      position: card.position,
      createdAt: card.createdAt.toISOString(),
      updatedAt: card.updatedAt.toISOString(),
    })),
  }))

  const revision = JSON.stringify(lists)
  const cardCount = lists.reduce((total, list) => total + list.cards.length, 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BoardHeader
        workspaceSlug={board.workspace.slug}
        boardId={board.id}
        boardName={board.name}
        listCount={lists.length}
        cardCount={cardCount}
      />
      <div className="flex min-h-0 flex-1 flex-col">
        {lists.length === 0 ? (
          <div className="border-b border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground sm:px-6">
            This board is empty. Add your first list to get started.
          </div>
        ) : null}
        <BoardCanvas
          key={revision}
          board={{
            id: board.id,
            name: board.name,
            lists,
          }}
        />
      </div>
    </div>
  )
}
