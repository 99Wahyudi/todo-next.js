"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { XIcon } from "lucide-react"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"

import type { ShellUser, WorkspaceSummary } from "./types"
import { AppSidebar } from "./app-sidebar"

type MobileNavProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspace: WorkspaceSummary
  workspaces: WorkspaceSummary[]
  user: ShellUser
}

export function MobileNav({
  open,
  onOpenChange,
  workspace,
  workspaces,
  user,
}: MobileNavProps) {
  const pathname = usePathname()

  useEffect(() => {
    onOpenChange(false)
  }, [pathname, onOpenChange])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Workspace navigation and account menu.
        </SheetDescription>
        <SheetClose className="absolute top-4 right-4 z-10 flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
          <XIcon className="size-4" />
          <span className="sr-only">Close navigation</span>
        </SheetClose>
        <AppSidebar workspace={workspace} workspaces={workspaces} user={user} />
      </SheetContent>
    </Sheet>
  )
}
