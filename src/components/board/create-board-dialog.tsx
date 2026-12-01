"use client"

import { useState, useTransition } from "react"
import { LayoutGridIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { createBoard } from "@/actions/board"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type CreateBoardDialogProps = {
  workspaceSlug: string
  triggerVariant?: "default" | "tile"
}

export function CreateBoardDialog({
  workspaceSlug,
  triggerVariant = "default",
}: CreateBoardDialogProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    startTransition(async () => {
      const result = await createBoard({ workspaceSlug, name })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      setName("")
      setOpen(false)
      toast.success("Board created")
    })
  }

  return (
    <>
      {triggerVariant === "tile" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex min-h-[180px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/60 p-6 text-center transition-colors hover:border-primary/40 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground shadow-sm transition-colors group-hover:text-primary">
            <PlusIcon className="size-5" />
          </span>
          <span className="mt-3 text-sm font-medium text-foreground">
            Create new board
          </span>
          <span className="mt-1 text-xs text-muted-foreground">
            Start a new project or sprint
          </span>
        </button>
      ) : (
        <Button onClick={() => setOpen(true)}>
          <PlusIcon />
          New board
        </Button>
      )}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) {
            setName("")
            setError("")
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
              <LayoutGridIcon className="size-5" />
            </span>
            <DialogTitle className="mt-2">Create board</DialogTitle>
            <DialogDescription>
              Give the board a short name. You can rename it later.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="board-name">Board name</Label>
              <Input
                id="board-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Product launch"
                maxLength={100}
                autoFocus
                required
              />
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Creating..." : "Create board"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
