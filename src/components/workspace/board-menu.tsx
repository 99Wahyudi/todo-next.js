"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { deleteBoard, renameBoard } from "@/actions/board"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type BoardMenuProps = {
  boardId: string
  boardName: string
  redirectAfterDelete?: string
}

export function BoardMenu({
  boardId,
  boardName,
  redirectAfterDelete,
}: BoardMenuProps) {
  const router = useRouter()
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [name, setName] = useState(boardName)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    startTransition(async () => {
      const result = await renameBoard({ boardId, name })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      setRenameOpen(false)
      toast.success("Board renamed")
    })
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteBoard({ boardId })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setDeleteOpen(false)
      toast.success("Board deleted")
      if (redirectAfterDelete) {
        router.push(redirectAfterDelete)
      }
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Options for ${boardName}`}
            />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => {
              setName(boardName)
              setError("")
              setRenameOpen(true)
            }}
          >
            <PencilIcon />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
              <PencilIcon className="size-5" />
            </span>
            <DialogTitle className="mt-2">Rename board</DialogTitle>
            <DialogDescription>
              Choose a new name for this board.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRename} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor={`rename-${boardId}`}>Board name</Label>
              <Input
                id={`rename-${boardId}`}
                value={name}
                onChange={(event) => setName(event.target.value)}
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
                onClick={() => setRenameOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{boardName}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This deletes the board, its lists, and its cards. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={pending}
            >
              {pending ? "Deleting..." : "Delete board"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
