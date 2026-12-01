import Link from "next/link"
import { ArrowLeftIcon, SearchXIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export default function WorkspaceNotFound() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <SearchXIcon className="size-5" />
        </span>
        <p className="mt-5 text-xs font-medium tracking-widest text-muted-foreground uppercase">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Workspace not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This workspace does not exist, or your account is not a member of it.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className={buttonVariants({ className: "gap-2" })}
          >
            <ArrowLeftIcon className="size-4" />
            Back to my workspace
          </Link>
        </div>
      </div>
    </div>
  )
}
