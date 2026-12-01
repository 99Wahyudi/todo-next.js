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
  requireBoardAccess,
  requireListAccess,
  requireUser,
} from "@/lib/permissions"
import { computePosition } from "@/lib/position"
import { reindexBoardLists } from "@/lib/reindex"
import {
  createListSchema,
  deleteListSchema,
  renameListSchema,
  reorderListSchema,
} from "@/lib/validations/list"

export async function createList(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = createListSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid list")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const board = await requireBoardAccess(user.id, parsed.data.boardId)

    const last = await db.list.findFirst({
      where: { boardId: board.id },
      orderBy: [{ position: "desc" }, { id: "desc" }],
      select: { position: true },
    })

    const list = await db.list.create({
      data: {
        boardId: board.id,
        title: parsed.data.title,
        position: generateKeyBetween(last?.position ?? null, null),
      },
    })

    revalidatePath(`/${board.workspace.slug}/boards/${board.id}`)
    return { id: list.id }
  })
}

export async function renameList(input: unknown): Promise<ActionResult> {
  const parsed = renameListSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid list")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const list = await requireListAccess(user.id, parsed.data.listId)

    await db.list.update({
      where: { id: list.id },
      data: { title: parsed.data.title },
    })

    revalidatePath(
      `/${list.board.workspace.slug}/boards/${list.board.id}`
    )
  })
}

export async function deleteList(input: unknown): Promise<ActionResult> {
  const parsed = deleteListSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid list")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const list = await requireListAccess(user.id, parsed.data.listId)

    await db.list.delete({ where: { id: list.id } })

    revalidatePath(
      `/${list.board.workspace.slug}/boards/${list.board.id}`
    )
  })
}

export async function reorderList(input: unknown): Promise<ActionResult> {
  const parsed = reorderListSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid list position")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const board = await requireBoardAccess(user.id, parsed.data.boardId)

    const list = await db.list.findFirst({
      where: { id: parsed.data.listId, boardId: board.id },
      select: { id: true },
    })

    if (!list) {
      throw new NotFoundError("List not found")
    }

    await db.$transaction(async (tx) => {
      const siblings = await tx.list.findMany({
        where: { boardId: board.id, id: { not: list.id } },
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: { id: true, position: true },
      })

      const index = Math.max(0, Math.min(parsed.data.targetIndex, siblings.length))

      let position: string
      try {
        position = computePosition(siblings, index)
      } catch {
        const reindexed = await reindexBoardLists(tx, board.id, list.id)
        position = computePosition(reindexed, index)
      }

      await tx.list.update({
        where: { id: list.id },
        data: { position },
      })
    })

    revalidatePath(`/${board.workspace.slug}/boards/${board.id}`)
  })
}
