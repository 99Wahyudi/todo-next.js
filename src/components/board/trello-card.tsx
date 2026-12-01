"use client"

import { CalendarIcon, PencilIcon } from "lucide-react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { formatDate, formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { BoardCard } from "@/lib/types"

type TrelloCardProps = {
  card: BoardCard
  listId: string
  onOpen: () => void
}

export function TrelloCard({ card, listId, onOpen }: TrelloCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", listId },
  })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative cursor-grab rounded-lg border border-border bg-card p-3 text-sm transition-all hover:border-foreground/15 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
        isDragging && "opacity-40"
      )}
    >
      <p className="font-medium leading-snug">{card.title}</p>
      {card.description ? (
        <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
          {card.description}
        </p>
      ) : null}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
        <span
          className="flex items-center gap-1"
          title={`Created ${formatDate(card.createdAt)}`}
        >
          <CalendarIcon className="size-3.5" />
          {formatRelativeTime(card.createdAt)}
        </span>
        <button
          type="button"
          aria-label={`Edit ${card.title}`}
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onOpen()
          }}
          className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <PencilIcon className="size-3.5" />
        </button>
      </div>
    </div>
  )
}
