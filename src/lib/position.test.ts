import { test } from "node:test"
import assert from "node:assert/strict"

import { appendPosition, computePosition } from "./position"

test("computePosition on an empty list returns a key", () => {
  const position = computePosition([], 0)
  assert.equal(typeof position, "string")
  assert.ok(position.length > 0)
})

test("appendPosition returns a key greater than the last item", () => {
  const first = computePosition([], 0)
  const next = appendPosition([{ position: first }])
  assert.ok(next > first)
})

test("beginning, between, and end positions stay ordered", () => {
  const first = computePosition([], 0)
  const second = computePosition([{ position: first }], 1)
  const before = computePosition([{ position: first }], 0)
  const between = computePosition(
    [{ position: first }, { position: second }],
    1
  )
  const after = computePosition(
    [{ position: first }, { position: second }],
    2
  )

  assert.ok(before < first)
  assert.ok(first < between && between < second)
  assert.ok(after > second)
})

test("computePosition clamps indexes to the list bounds", () => {
  const first = computePosition([], 0)
  const second = computePosition([{ position: first }], 1)

  const beforeAll = computePosition([{ position: first }, { position: second }], -5)
  const afterAll = computePosition([{ position: first }, { position: second }], 99)

  assert.ok(beforeAll < first)
  assert.ok(afterAll > second)
})
