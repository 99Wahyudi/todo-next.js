import type { ReactNode } from "react"
import { notFound, redirect } from "next/navigation"

import { WorkspaceShell } from "@/components/layout/workspace-shell"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { requireWorkspaceBySlug } from "@/lib/permissions"

export const dynamic = "force-dynamic"

type WorkspaceLayoutProps = {
  children: ReactNode
  params: Promise<{ workspaceSlug: string }>
}

export default async function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps) {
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

  const memberships = await db.membership.findMany({
    where: { userId: session.user.id },
    include: { workspace: true },
    orderBy: { createdAt: "asc" },
  })

  return (
    <WorkspaceShell
      workspace={workspace}
      workspaces={memberships.map((membership) => membership.workspace)}
      user={{
        name: session.user.name ?? null,
        email: session.user.email ?? null,
      }}
    >
      {children}
    </WorkspaceShell>
  )
}
