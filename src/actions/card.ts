"use server"

import { generateKeyBetween } from "fractional-indexing"
import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import {
  fail,
  NotFoundError,
  toActionResult,
  type ActionResult,
} from "@/lib/errors"
import {
  requireCardAccess,
  requireListAccess,
  requireUser,
} from "@/lib/permissions"
import { computePosition } from "@/lib/position"
import { reindexListCards } from "@/lib/reindex"
import {
  createCardSchema,
  deleteCardSchema,
  moveCardSchema,
  updateCardSchema,
} from "@/lib/validations/card"

export async function createCard(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = createCardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid card")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const list = await requireListAccess(user.id, parsed.data.listId)

    const last = await db.card.findFirst({
      where: { listId: list.id },
      orderBy: [{ position: "desc" }, { id: "desc" }],
      select: { position: true },
    })

    const card = await db.card.create({
      data: {
        listId: list.id,
        title: parsed.data.title,
        position: generateKeyBetween(last?.position ?? null, null),
      },
    })

    revalidatePath(
      `/${list.board.workspace.slug}/boards/${list.board.id}`
    )
    return { id: card.id }
  })
}

export async function updateCard(input: unknown): Promise<ActionResult> {
  const parsed = updateCardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid card")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const card = await requireCardAccess(user.id, parsed.data.cardId)

    const description = parsed.data.description?.trim()
      ? parsed.data.description
      : null

    await db.card.update({
      where: { id: card.id },
      data: { title: parsed.data.title, description },
    })

    revalidatePath(
      `/${card.list.board.workspace.slug}/boards/${card.list.boardId}`
    )
  })
}

export async function deleteCard(input: unknown): Promise<ActionResult> {
  const parsed = deleteCardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid card")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const card = await requireCardAccess(user.id, parsed.data.cardId)

    await db.card.delete({ where: { id: card.id } })

    revalidatePath(
      `/${card.list.board.workspace.slug}/boards/${card.list.boardId}`
    )
  })
}

export async function moveCard(input: unknown): Promise<ActionResult> {
  const parsed = moveCardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid card position")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const card = await requireCardAccess(user.id, parsed.data.cardId)

    const targetList = await db.list.findFirst({
      where: {
        id: parsed.data.targetListId,
        boardId: card.list.boardId,
        board: {
          workspace: { memberships: { some: { userId: user.id } } },
        },
      },
      include: { board: { include: { workspace: true } } },
    })

    if (!targetList) {
      throw new NotFoundError("List not found")
    }

    await db.$transaction(async (tx) => {
      const siblings = await tx.card.findMany({
        where: { listId: targetList.id, id: { not: card.id } },
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: { id: true, position: true },
      })

      const index = Math.max(
        0,
        Math.min(parsed.data.targetIndex, siblings.length)
      )

      let position: string
      try {
        position = computePosition(siblings, index)
      } catch {
        const reindexed = await reindexListCards(tx, targetList.id, card.id)
        position = computePosition(reindexed, index)
      }

      await tx.card.update({
        where: { id: card.id },
        data: { listId: targetList.id, position },
      })
    })

    revalidatePath(
      `/${targetList.board.workspace.slug}/boards/${targetList.boardId}`
    )
  })
}
