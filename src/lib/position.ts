import { generateKeyBetween } from "fractional-indexing"

export type Positioned = { position: string }

export function computePosition(items: Positioned[], index: number): string {
  const clamped = Math.max(0, Math.min(index, items.length))
  const prev = items[clamped - 1]?.position ?? null
  const next = items[clamped]?.position ?? null
  return generateKeyBetween(prev, next)
}

export function appendPosition(items: Positioned[]): string {
  return generateKeyBetween(items.at(-1)?.position ?? null, null)
}

export function isOrdered(items: Positioned[]): boolean {
  return items.every(
    (item, index) => index === 0 || items[index - 1].position < item.position
  )
}
