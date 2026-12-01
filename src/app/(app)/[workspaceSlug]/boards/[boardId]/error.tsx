"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ArrowLeftIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"

type BoardErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function BoardError({ error, reset }: BoardErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error)
    }
  }, [error])

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlertIcon className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The board could not be loaded. Try again, or go back to your boards.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Button onClick={reset} className="gap-2">
            <RefreshCwIcon className="size-4" />
            Try again
          </Button>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", className: "gap-2" })}
          >
            <ArrowLeftIcon className="size-4" />
            Back to boards
          </Link>
        </div>
      </div>
    </div>
  )
}
