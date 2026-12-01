import type { Board, Membership, Workspace } from "@prisma/client"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { NotFoundError, UnauthorizedError } from "@/lib/errors"

export type SessionUser = {
  id: string
  name: string | null
  email: string | null
}

export async function requireUser(): Promise<SessionUser> {
  const session = await auth()

  if (!session?.user?.id) {
    throw new UnauthorizedError()
  }

  return {
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
  }
}

export async function requireMembership(
  userId: string,
  workspaceId: string
): Promise<Membership> {
  const membership = await db.membership.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
  })

  if (!membership) {
    throw new NotFoundError("Workspace not found")
  }

  return membership
}

export async function requireWorkspaceBySlug(
  userId: string,
  slug: string
): Promise<Workspace> {
  const workspace = await db.workspace.findFirst({
    where: {
      slug,
      memberships: { some: { userId } },
    },
  })

  if (!workspace) {
    throw new NotFoundError("Workspace not found")
  }

  return workspace
}

export async function requireBoardAccess(
  userId: string,
  boardId: string
): Promise<Board & { workspace: Workspace }> {
  const board = await db.board.findFirst({
    where: {
      id: boardId,
      workspace: { memberships: { some: { userId } } },
    },
    include: { workspace: true },
  })

  if (!board) {
    throw new NotFoundError("Board not found")
  }

  return board
}

export async function requireListAccess(userId: string, listId: string) {
  const list = await db.list.findFirst({
    where: {
      id: listId,
      board: { workspace: { memberships: { some: { userId } } } },
    },
    include: { board: { include: { workspace: true } } },
  })

  if (!list) {
    throw new NotFoundError("List not found")
  }

  return list
}

export async function requireCardAccess(userId: string, cardId: string) {
  const card = await db.card.findFirst({
    where: {
      id: cardId,
      list: { board: { workspace: { memberships: { some: { userId } } } } },
    },
    include: { list: { include: { board: { include: { workspace: true } } } } },
  })

  if (!card) {
    throw new NotFoundError("Card not found")
  }

  return card
}
