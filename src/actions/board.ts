"use server"

import { revalidatePath } from "next/cache"

import { db } from "@/lib/db"
import { fail, toActionResult, type ActionResult } from "@/lib/errors"
import {
  requireBoardAccess,
  requireUser,
  requireWorkspaceBySlug,
} from "@/lib/permissions"
import {
  createBoardSchema,
  deleteBoardSchema,
  renameBoardSchema,
} from "@/lib/validations/board"

export async function createBoard(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = createBoardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid board")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const workspace = await requireWorkspaceBySlug(
      user.id,
      parsed.data.workspaceSlug
    )

    const board = await db.board.create({
      data: { workspaceId: workspace.id, name: parsed.data.name },
    })

    revalidatePath(`/${workspace.slug}`)
    return { id: board.id }
  })
}

export async function renameBoard(input: unknown): Promise<ActionResult> {
  const parsed = renameBoardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid board")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const board = await requireBoardAccess(user.id, parsed.data.boardId)

    await db.board.update({
      where: { id: board.id },
      data: { name: parsed.data.name },
    })

    revalidatePath(`/${board.workspace.slug}`)
    revalidatePath(`/${board.workspace.slug}/boards/${board.id}`)
  })
}

export async function deleteBoard(input: unknown): Promise<ActionResult> {
  const parsed = deleteBoardSchema.safeParse(input)
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid board")
  }

  return toActionResult(async () => {
    const user = await requireUser()
    const board = await requireBoardAccess(user.id, parsed.data.boardId)

    await db.board.delete({ where: { id: board.id } })

    revalidatePath(`/${board.workspace.slug}`)
    revalidatePath(`/${board.workspace.slug}/boards/${board.id}`)
  })
}
