import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { test } from "node:test"

import {
  createVerificationToken,
  hashVerificationToken,
  isTokenExpired,
  verificationExpiry,
  VERIFICATION_TTL_HOURS,
} from "./verification"

test("createVerificationToken produces a URL-safe token", () => {
  const token = createVerificationToken()
  assert.match(token, /^[A-Za-z0-9_-]+$/)
  assert.ok(token.length >= 40)
})

test("hashVerificationToken returns a stable sha256 digest", () => {
  const token = "verification-token"
  assert.equal(
    hashVerificationToken(token),
    createHash("sha256").update(token).digest("hex")
  )
})

test("verificationExpiry is 24 hours after the supplied time", () => {
  const now = new Date("2026-11-22T00:00:00.000Z")
  assert.equal(VERIFICATION_TTL_HOURS, 24)
  assert.equal(
    verificationExpiry(now).toISOString(),
    "2026-11-23T00:00:00.000Z"
  )
})

test("isTokenExpired compares against the supplied time", () => {
  const now = new Date("2026-11-22T00:00:00.000Z")
  assert.equal(isTokenExpired(new Date(now.getTime() - 1), now), true)
  assert.equal(isTokenExpired(new Date(now.getTime() + 1), now), false)
})
