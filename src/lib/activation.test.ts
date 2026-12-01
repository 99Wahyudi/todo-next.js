import assert from "node:assert/strict"
import { test } from "node:test"

import {
  activationPath,
  needsActivationEmail,
  parseActivationStatus,
} from "./activation"

test("parseActivationStatus accepts only success", () => {
  assert.equal(parseActivationStatus("success"), "success")
})

test("parseActivationStatus treats missing or repeated status as invalid", () => {
  assert.equal(parseActivationStatus(undefined), "invalid")
  assert.equal(parseActivationStatus("invalid"), "invalid")
  assert.equal(parseActivationStatus(["success", "invalid"]), "invalid")
})

test("activationPath builds the activation result URL", () => {
  assert.equal(activationPath("success"), "/activate?status=success")
  assert.equal(activationPath("invalid"), "/activate?status=invalid")
})

test("needsActivationEmail only resends for unverified existing accounts", () => {
  assert.equal(needsActivationEmail(null), false)
  assert.equal(needsActivationEmail({ emailVerified: new Date() }), false)
  assert.equal(needsActivationEmail({ emailVerified: null }), true)
})
