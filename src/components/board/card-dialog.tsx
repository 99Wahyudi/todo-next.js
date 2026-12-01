"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"
import { Trash2Icon } from "lucide-react"

import { deleteCard, updateCard } from "@/actions/card"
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatDate, formatRelativeTime } from "@/lib/format"
import type { BoardCard } from "@/lib/types"

type CardDialogProps = {
  card: BoardCard | null
  listTitle: string
  onOpenChange: (open: boolean) => void
}

export function CardDialog({
  card,
  listTitle,
  onOpenChange,
}: CardDialogProps) {
  const [title, setTitle] = useState(card?.title ?? "")
  const [description, setDescription] = useState(card?.description ?? "")
  const [error, setError] = useState("")
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!card) return
    setError("")

    startTransition(async () => {
      const result = await updateCard({
        cardId: card.id,
        title,
        description,
      })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      onOpenChange(false)
      toast.success("Card saved")
    })
  }

  function handleDelete() {
    if (!card) return

    startTransition(async () => {
      const result = await deleteCard({ cardId: card.id })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setDeleteOpen(false)
      onOpenChange(false)
      toast.success("Card deleted")
    })
  }

  return (
    <>
      <Dialog open={Boolean(card)} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[88vh] gap-0 overflow-y-auto p-0 sm:max-w-[880px]">
          {card ? (
            <div className="grid md:grid-cols-[minmax(0,1fr)_260px]">
              <div className="min-w-0 p-6">
                <DialogHeader className="pr-8">
                  <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Card details
                  </p>
                  <DialogTitle className="mt-1 text-lg">Edit card</DialogTitle>
                  <DialogDescription>
                    Update the title or description, then save.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSave} className="mt-5 grid gap-5">
                  <div className="grid gap-2">
                    <Label htmlFor="card-title">Title</Label>
                    <Input
                      id="card-title"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      maxLength={200}
                      autoFocus
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="card-description">Description</Label>
                    <Textarea
                      id="card-description"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="Add more context for this card..."
                      rows={7}
                      maxLength={5000}
                    />
                  </div>

                  {error ? (
                    <p role="alert" className="text-sm text-destructive">
                      {error}
                    </p>
                  ) : null}

                  <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => onOpenChange(false)}
                      disabled={pending}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={pending}>
                      {pending ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </form>
              </div>

              <aside className="border-t border-border bg-muted/40 p-6 md:rounded-r-xl md:border-t-0 md:border-l">
                <h3 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Details
                </h3>
                <dl className="mt-4 grid gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">List</dt>
                    <dd className="mt-1 font-medium">{listTitle || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Created</dt>
                    <dd className="mt-1">{formatDate(card.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Updated</dt>
                    <dd className="mt-1">{formatRelativeTime(card.updatedAt)}</dd>
                  </div>
                </dl>

                <div className="mt-6 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteOpen(true)}
                    disabled={pending}
                  >
                    <Trash2Icon />
                    Delete card
                  </Button>
                </div>
              </aside>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this card?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the card permanently. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={pending}
            >
              {pending ? "Deleting..." : "Delete card"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
