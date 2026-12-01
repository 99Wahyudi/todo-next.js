"use client"

import { useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"

import type { ShellUser, WorkspaceSummary } from "./types"
import { AppSidebar } from "./app-sidebar"
import { MobileNav } from "./mobile-nav"
import { UserMenu } from "./user-menu"

type WorkspaceShellProps = {
  workspace: WorkspaceSummary
  workspaces: WorkspaceSummary[]
  user: ShellUser
  children: ReactNode
}

export function WorkspaceShell({
  workspace,
  workspaces,
  user,
  children,
}: WorkspaceShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const section = pathname.includes("/boards/") ? "Board" : "Boards"

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <AppSidebar
          workspace={workspace}
          workspaces={workspaces}
          user={user}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 lg:hidden"
          >
            <MenuIcon className="size-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="truncate font-semibold text-foreground">
              {workspace.name}
            </span>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">{section}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <UserMenu user={user} compact />
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      </div>

      <MobileNav
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        workspace={workspace}
        workspaces={workspaces}
        user={user}
      />
    </div>
  )
}
