import { Role } from "@prisma/client"

import { db } from "@/lib/db"

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)

  return slug || "workspace"
}

type WorkspaceSummary = {
  id: string
  name: string
  slug: string
}

export async function ensurePersonalWorkspace(
  userId: string,
  name: string | null | undefined,
  email: string
): Promise<WorkspaceSummary> {
  const existing = await db.membership.findFirst({
    where: { userId },
    include: { workspace: true },
    orderBy: { createdAt: "asc" },
  })

  if (existing) {
    return existing.workspace
  }

  const displayName = name?.trim() || email.split("@")[0] || "My"
  const slug = `${slugify(displayName)}-${userId.slice(-6)}`

  try {
    return await db.workspace.create({
      data: {
        name: `${displayName}'s Workspace`,
        slug,
        memberships: {
          create: { userId, role: Role.OWNER },
        },
      },
    })
  } catch (error) {
    const concurrent = await db.membership.findFirst({
      where: { userId },
      include: { workspace: true },
      orderBy: { createdAt: "asc" },
    })

    if (concurrent) return concurrent.workspace
    throw error
  }
}
