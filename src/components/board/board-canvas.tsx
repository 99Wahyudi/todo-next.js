"use client"

import { useRef, useState, useTransition } from "react"
import { PlusIcon } from "lucide-react"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable"
import { toast } from "sonner"

import { createList } from "@/actions/list"
import { moveCard } from "@/actions/card"
import { reorderList } from "@/actions/list"
import { CardDialog } from "@/components/board/card-dialog"
import { ListColumn } from "@/components/board/list-column"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { BoardCard, BoardData, BoardList } from "@/lib/types"

type BoardCanvasProps = {
  board: BoardData
}

export function BoardCanvas({ board }: BoardCanvasProps) {
  const [lists, setLists] = useState<BoardList[]>(board.lists)
  const listsRef = useRef<BoardList[]>(board.lists)
  const snapshotRef = useRef<BoardList[]>(board.lists)

  const [activeType, setActiveType] = useState<"card" | "list" | null>(null)
  const [activeCard, setActiveCard] = useState<BoardCard | null>(null)
  const [activeList, setActiveList] = useState<BoardList | null>(null)
  const [editingCard, setEditingCard] = useState<BoardCard | null>(null)

  const [isPending, startTransition] = useTransition()

  const editingList = editingCard
    ? lists.find((list) =>
        list.cards.some((card) => card.id === editingCard.id)
      ) ?? null
    : null

  function updateLists(next: BoardList[]) {
    listsRef.current = next
    setLists(next)
  }

  function findContainer(id: string): string | null {
    if (listsRef.current.some((list) => list.id === id)) return id
    return (
      listsRef.current.find((list) =>
        list.cards.some((card) => card.id === id)
      )?.id ?? null
    )
  }

  function resetActive() {
    setActiveType(null)
    setActiveCard(null)
    setActiveList(null)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  function handleDragStart(event: DragStartEvent) {
    snapshotRef.current = listsRef.current.map((list) => ({
      ...list,
      cards: [...list.cards],
    }))

    const id = String(event.active.id)
    const type = event.active.data.current?.type as "card" | "list" | undefined

    if (type === "list") {
      setActiveType("list")
      setActiveList(listsRef.current.find((list) => list.id === id) ?? null)
      setActiveCard(null)
      return
    }

    setActiveType("card")
    setActiveCard(
      listsRef.current
        .flatMap((list) => list.cards)
        .find((card) => card.id === id) ?? null
    )
    setActiveList(null)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return
    if (active.data.current?.type !== "card") return

    const activeId = String(active.id)
    const overId = String(over.id)
    const activeContainer = findContainer(activeId)
    const overContainer = findContainer(overId)

    if (
      !activeContainer ||
      !overContainer ||
      activeContainer === overContainer
    ) {
      return
    }

    const current = listsRef.current
    const source = current.find((list) => list.id === activeContainer)
    const target = current.find((list) => list.id === overContainer)
    if (!source || !target) return

    const activeIndex = source.cards.findIndex((card) => card.id === activeId)
    if (activeIndex === -1) return

    const overIndex = target.cards.findIndex((card) => card.id === overId)
    const insertIndex = overIndex >= 0 ? overIndex : target.cards.length
    const movedCard = source.cards[activeIndex]

    updateLists(
      current.map((list) => {
        if (list.id === activeContainer) {
          return {
            ...list,
            cards: list.cards.filter((card) => card.id !== activeId),
          }
        }
        if (list.id === overContainer) {
          const cards = [...list.cards]
          cards.splice(insertIndex, 0, movedCard)
          return { ...list, cards }
        }
        return list
      })
    )
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    const id = String(active.id)
    const type = active.data.current?.type as "card" | "list" | undefined

    if (!over) {
      updateLists(snapshotRef.current)
      resetActive()
      return
    }

    if (type === "list") {
      const current = listsRef.current
      const overListId = findContainer(String(over.id)) ?? String(over.id)
      const oldIndex = current.findIndex((list) => list.id === id)
      const newIndex = current.findIndex((list) => list.id === overListId)

      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
        resetActive()
        return
      }

      const next = arrayMove(current, oldIndex, newIndex)
      updateLists(next)
      const snapshot = snapshotRef.current

      startTransition(async () => {
        const result = await reorderList({
          boardId: board.id,
          listId: id,
          targetIndex: newIndex,
        })
        if (!result.ok) {
          updateLists(snapshot)
          toast.error(result.error)
        }
      })

      resetActive()
      return
    }

    if (type === "card") {
      const current = listsRef.current
      const activeContainer = findContainer(id)
      const overContainer = findContainer(String(over.id))

      if (!activeContainer || !overContainer) {
        updateLists(snapshotRef.current)
        resetActive()
        return
      }

      let next = current

      if (activeContainer === overContainer) {
        const list = current.find((item) => item.id === activeContainer)
        if (list) {
          const oldIndex = list.cards.findIndex((card) => card.id === id)
          const newIndex = list.cards.findIndex(
            (card) => card.id === String(over.id)
          )
          if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
            next = current.map((item) =>
              item.id === activeContainer
                ? { ...item, cards: arrayMove(item.cards, oldIndex, newIndex) }
                : item
            )
            updateLists(next)
          }
        }
      }

      const targetList = next.find((list) =>
        list.cards.some((card) => card.id === id)
      )
      if (!targetList) {
        resetActive()
        return
      }

      const targetIndex = targetList.cards.findIndex((card) => card.id === id)
      const snapshot = snapshotRef.current

      startTransition(async () => {
        const result = await moveCard({
          cardId: id,
          targetListId: targetList.id,
          targetIndex,
        })
        if (!result.ok) {
          updateLists(snapshot)
          toast.error(result.error)
        }
      })
    }

    resetActive()
  }

  function handleDragCancel() {
    updateLists(snapshotRef.current)
    resetActive()
  }

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {isPending ? "Saving board changes" : ""}
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={lists.map((list) => list.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="scrollbar-thin flex min-h-full w-full flex-1 items-start gap-4 overflow-x-auto px-4 py-6 sm:px-6">
            {lists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                onCardOpen={setEditingCard}
              />
            ))}
            <AddListForm boardId={board.id} />
          </div>
        </SortableContext>

        <DragOverlay dropAnimation={null}>
          {activeType === "card" && activeCard ? (
            <div className="w-[280px] rotate-2 cursor-grabbing rounded-lg border border-border bg-card p-3 text-sm shadow-xl sm:w-80">
              <p className="font-medium leading-snug">{activeCard.title}</p>
              {activeCard.description ? (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {activeCard.description}
                </p>
              ) : null}
            </div>
          ) : activeType === "list" && activeList ? (
            <div className="w-[280px] rotate-1 rounded-xl border border-border bg-muted p-3 text-sm font-semibold shadow-xl sm:w-80">
              {activeList.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <CardDialog
        key={editingCard?.id ?? "closed"}
        card={editingCard}
        listTitle={editingList?.title ?? ""}
        onOpenChange={(open) => {
          if (!open) setEditingCard(null)
        }}
      />
    </>
  )
}

function AddListForm({ boardId }: { boardId: string }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    startTransition(async () => {
      const result = await createList({ boardId, title: trimmed })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setTitle("")
      setOpen(false)
      toast.success("List added")
    })
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-28 w-[280px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/60 p-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:w-80"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-muted">
          <PlusIcon className="size-4" />
        </span>
        Add another list
      </button>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-[280px] shrink-0 rounded-xl border border-border bg-muted p-2 sm:w-80"
    >
      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="List name"
        maxLength={100}
        autoFocus
        disabled={pending}
      />
      <div className="mt-2 flex items-center gap-2">
        <Button type="submit" size="sm" disabled={pending || !title.trim()}>
          {pending ? "Adding..." : "Add list"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setOpen(false)
            setTitle("")
          }}
          disabled={pending}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
