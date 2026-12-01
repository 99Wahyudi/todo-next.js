"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboardIcon } from "lucide-react"

import { cn } from "@/lib/utils"

import type { ShellUser, WorkspaceSummary } from "./types"
import { UserMenu } from "./user-menu"
import { WorkspaceSwitcher } from "./workspace-switcher"

type AppSidebarProps = {
  workspace: WorkspaceSummary
  workspaces: WorkspaceSummary[]
  user: ShellUser
}

export function AppSidebar({
  workspace,
  workspaces,
  user,
}: AppSidebarProps) {
  const pathname = usePathname()
  const boardsActive =
    pathname === `/${workspace.slug}` ||
    pathname.startsWith(`/${workspace.slug}/boards/`)

  return (
    <div className="flex h-full w-full flex-col p-4">
      <Link
        href={`/${workspace.slug}`}
        className="flex items-center gap-2.5 rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-sm">
          T
        </span>
        <span className="text-base font-semibold tracking-tight">Taskflow</span>
      </Link>

      <div className="mt-6">
        <p className="px-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          Workspace
        </p>
        <div className="mt-2">
          <WorkspaceSwitcher workspace={workspace} workspaces={workspaces} />
        </div>
      </div>

      <nav className="mt-6 flex flex-col gap-1">
        <p className="px-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          Menu
        </p>
        <Link
          href={`/${workspace.slug}`}
          className={cn(
            "mt-2 flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            boardsActive
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <LayoutDashboardIcon className="size-4" />
          Boards
        </Link>
      </nav>

      <div className="mt-6 rounded-xl border border-border bg-muted/50 p-3">
        <p className="text-xs font-medium text-foreground">Drag to plan</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Move cards between lists. Their order is saved automatically.
        </p>
      </div>

      <div className="mt-auto border-t border-border pt-3">
        <UserMenu user={user} />
      </div>
    </div>
  )
}
