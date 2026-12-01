import { generateKeyBetween } from "fractional-indexing"
import type { Prisma } from "@prisma/client"

export type Reindexed = { id: string; position: string }

export async function reindexListCards(
  tx: Prisma.TransactionClient,
  listId: string,
  excludeCardId?: string
): Promise<Reindexed[]> {
  const cards = await tx.card.findMany({
    where: {
      listId,
      ...(excludeCardId ? { id: { not: excludeCardId } } : {}),
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true },
  })

  const reindexed: Reindexed[] = []
  let previous: string | null = null

  for (const card of cards) {
    previous = generateKeyBetween(previous, null)
    reindexed.push({ id: card.id, position: previous })
  }

  await Promise.all(
    reindexed.map(({ id, position }) =>
      tx.card.update({ where: { id }, data: { position } })
    )
  )

  return reindexed
}

export async function reindexBoardLists(
  tx: Prisma.TransactionClient,
  boardId: string,
  excludeListId?: string
): Promise<Reindexed[]> {
  const lists = await tx.list.findMany({
    where: {
      boardId,
      ...(excludeListId ? { id: { not: excludeListId } } : {}),
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true },
  })

  const reindexed: Reindexed[] = []
  let previous: string | null = null

  for (const list of lists) {
    previous = generateKeyBetween(previous, null)
    reindexed.push({ id: list.id, position: previous })
  }

  await Promise.all(
    reindexed.map(({ id, position }) =>
      tx.list.update({ where: { id }, data: { position } })
    )
  )

  return reindexed
}
