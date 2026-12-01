import assert from "node:assert/strict"
import { test } from "node:test"

import { registerSchema } from "./auth"

const validInput = {
  name: "Nadia Putri",
  email: "Nadia@Example.COM",
  password: "password123",
  confirmPassword: "password123",
}

test("registerSchema normalizes email and trims name", () => {
  const result = registerSchema.safeParse({
    ...validInput,
    name: "  Nadia Putri  ",
  })

  assert.equal(result.success, true)
  if (result.success) {
    assert.equal(result.data.name, "Nadia Putri")
    assert.equal(result.data.email, "nadia@example.com")
  }
})

test("registerSchema rejects mismatched password confirmation", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validInput,
      confirmPassword: "different123",
    }).success,
    false
  )
})

test("registerSchema rejects short passwords", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validInput,
      password: "short",
      confirmPassword: "short",
    }).success,
    false
  )
})

test("registerSchema rejects an empty name", () => {
  assert.equal(registerSchema.safeParse({ ...validInput, name: "   " }).success, false)
})
