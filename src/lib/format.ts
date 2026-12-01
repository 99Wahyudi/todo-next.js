export const BOARD_ACCENTS = [
  "#4f46e5",
  "#2563eb",
  "#7c3aed",
  "#d97706",
  "#16a34a",
  "#dc2626",
] as const

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value)
}

export function formatDate(value: Date | string): string {
  return dateFormatter.format(toDate(value))
}

export function formatRelativeTime(
  value: Date | string,
  now: Date = new Date()
): string {
  const date = toDate(value)
  const diff = now.getTime() - date.getTime()

  if (diff < 60_000) return "just now"

  const minutes = Math.floor(diff / 60_000)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(diff / 3_600_000)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(diff / 86_400_000)
  if (days < 30) return `${days}d ago`

  return formatDate(date)
}

export function getInitials(
  name: string | null | undefined,
  email: string | null | undefined
): string {
  const source = name?.trim() || email?.trim() || "Taskflow"
  const words = source.split(/\s+/).filter(Boolean)

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

export function getBoardAccent(seed: string): string {
  let hash = 0
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return BOARD_ACCENTS[hash % BOARD_ACCENTS.length]
}
