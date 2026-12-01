import assert from "node:assert/strict"
import { test } from "node:test"

import {
  BOARD_ACCENTS,
  formatDate,
  formatRelativeTime,
  getBoardAccent,
  getInitials,
} from "./format"

const now = new Date("2026-11-19T12:00:00Z")

test("formatRelativeTime shows recent timestamps compactly", () => {
  assert.equal(formatRelativeTime(new Date("2026-11-19T11:59:40Z"), now), "just now")
  assert.equal(formatRelativeTime(new Date("2026-11-19T11:55:00Z"), now), "5m ago")
  assert.equal(formatRelativeTime(new Date("2026-11-19T10:00:00Z"), now), "2h ago")
  assert.equal(formatRelativeTime(new Date("2026-11-16T12:00:00Z"), now), "3d ago")
})

test("formatRelativeTime falls back to a date after 30 days", () => {
  const old = new Date("2026-10-05T12:00:00Z")
  assert.equal(formatRelativeTime(old, now), formatDate(old))
})

test("formatRelativeTime treats future timestamps as just now", () => {
  assert.equal(formatRelativeTime(new Date("2026-11-19T12:05:00Z"), now), "just now")
})

test("formatDate renders a short human date", () => {
  assert.equal(formatDate(new Date(2026, 10, 19)), "Nov 19, 2026")
})

test("getInitials uses name words first and falls back to email", () => {
  assert.equal(getInitials("Dina Ayu", "dina@example.com"), "DA")
  assert.equal(getInitials("Dina", "dina@example.com"), "DI")
  assert.equal(getInitials(null, "dev@taskflow.local"), "DE")
  assert.equal(getInitials(null, null), "TA")
})

test("getBoardAccent is deterministic and always in the palette", () => {
  const first = getBoardAccent("board-123")
  assert.equal(first, getBoardAccent("board-123"))
  assert.equal((BOARD_ACCENTS as readonly string[]).includes(first), true)
})
