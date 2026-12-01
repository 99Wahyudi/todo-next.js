import type { ReactNode } from "react"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { ensurePersonalWorkspace } from "@/lib/workspace"

export const dynamic = "force-dynamic"

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth()

  if (!session?.user?.id) {
    redirect("/login")
  }

  await ensurePersonalWorkspace(
    session.user.id,
    session.user.name,
    session.user.email ?? ""
  )

  return <>{children}</>
}
