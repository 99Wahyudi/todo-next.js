"use client"

import { useState, useTransition } from "react"
import {
  GripVerticalIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { toast } from "sonner"

import { createCard } from "@/actions/card"
import { deleteList, renameList } from "@/actions/list"
import { TrelloCard } from "@/components/board/trello-card"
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
import { cn } from "@/lib/utils"
import type { BoardCard, BoardList } from "@/lib/types"

type ListColumnProps = {
  list: BoardList
  onCardOpen: (card: BoardCard) => void
}

export function ListColumn({ list, onCardOpen }: ListColumnProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: list.id, data: { type: "list" } })

  const [title, setTitle] = useState("")
  const [addOpen, setAddOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  const [renameOpen, setRenameOpen] = useState(false)
  const [renameValue, setRenameValue] = useState(list.title)
  const [renameError, setRenameError] = useState("")
  const [deleteOpen, setDeleteOpen] = useState(false)

  function handleAddCard(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    startTransition(async () => {
      const result = await createCard({ listId: list.id, title: trimmed })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setTitle("")
      setAddOpen(false)
    })
  }

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setRenameError("")

    startTransition(async () => {
      const result = await renameList({ listId: list.id, title: renameValue })
      if (!result.ok) {
        setRenameError(result.error)
        toast.error(result.error)
        return
      }
      setRenameOpen(false)
      toast.success("List renamed")
    })
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteList({ listId: list.id })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setDeleteOpen(false)
      toast.success("List deleted")
    })
  }

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex w-[280px] shrink-0 flex-col rounded-xl bg-muted p-2 sm:w-80",
        isDragging && "opacity-40"
      )}
    >
      <div className="flex items-center justify-between gap-2 px-1 pt-1">
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Reorder ${list.title}`}
            className="flex size-7 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none active:cursor-grabbing"
          >
            <GripVerticalIcon className="size-4" />
          </button>
          <h2 className="truncate text-sm font-semibold">{list.title}</h2>
          <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {list.cards.length}
          </span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Options for ${list.title}`}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => {
                setRenameValue(list.title)
                setRenameError("")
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
      </div>

      <SortableContext
        items={list.cards.map((card) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-10 flex-col gap-2 px-1 py-2">
          {list.cards.map((card) => (
            <TrelloCard
              key={card.id}
              card={card}
              listId={list.id}
              onOpen={() => onCardOpen(card)}
            />
          ))}
          {list.cards.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-card/40 p-4 text-center text-xs text-muted-foreground">
              No cards yet
            </p>
          ) : null}
        </div>
      </SortableContext>

      {addOpen ? (
        <form
          onSubmit={handleAddCard}
          className="flex flex-col gap-2 px-1 pb-1"
        >
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter a card title"
            maxLength={200}
            className="bg-card"
            autoFocus
            disabled={pending}
          />
          <div className="flex items-center gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={pending || title.trim().length === 0}
            >
              Add card
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setAddOpen(false)
                setTitle("")
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <PlusIcon className="size-4" />
          Add card
        </button>
      )}

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename list</DialogTitle>
            <DialogDescription>
              Choose a new name for this list.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRename} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor={`rename-list-${list.id}`}>List name</Label>
              <Input
                id={`rename-list-${list.id}`}
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
                maxLength={100}
                autoFocus
                required
              />
              {renameError ? (
                <p role="alert" className="text-sm text-destructive">
                  {renameError}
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
            <AlertDialogTitle>Delete “{list.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This deletes the list and all of its cards. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={pending}
            >
              {pending ? "Deleting..." : "Delete list"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
