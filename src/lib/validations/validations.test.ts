import { test } from "node:test"
import assert from "node:assert/strict"

import { boardNameSchema } from "./board"
import { moveCardSchema } from "./card"

test("boardNameSchema accepts a normal name", () => {
  const result = boardNameSchema.safeParse("Product Launch")
  assert.equal(result.success, true)
  if (result.success) assert.equal(result.data, "Product Launch")
})

test("boardNameSchema trims surrounding whitespace", () => {
  const result = boardNameSchema.safeParse("  Roadmap  ")
  assert.equal(result.success, true)
  if (result.success) assert.equal(result.data, "Roadmap")
})

test("boardNameSchema rejects empty and whitespace-only names", () => {
  assert.equal(boardNameSchema.safeParse("").success, false)
  assert.equal(boardNameSchema.safeParse("   ").success, false)
})

test("boardNameSchema rejects names over 100 characters", () => {
  assert.equal(boardNameSchema.safeParse("a".repeat(101)).success, false)
})

test("moveCardSchema rejects negative and non-integer indexes", () => {
  const base = { cardId: "card_1", targetListId: "list_1" }
  assert.equal(moveCardSchema.safeParse({ ...base, targetIndex: -1 }).success, false)
  assert.equal(moveCardSchema.safeParse({ ...base, targetIndex: 1.5 }).success, false)
  assert.equal(moveCardSchema.safeParse({ ...base, targetIndex: 0 }).success, true)
})
