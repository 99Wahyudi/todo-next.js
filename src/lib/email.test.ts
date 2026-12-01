import assert from "node:assert/strict"
import { test } from "node:test"

import type { SendMailOptions } from "nodemailer"

import {
  buildVerificationLink,
  sendVerificationEmail,
  type ActivationMailer,
} from "./email"

const smtpKeys = [
  "AUTH_URL",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_SECURE",
  "SMTP_USER",
  "SMTP_PASS",
  "EMAIL_FROM",
] as const

function configureSmtp() {
  const original = Object.fromEntries(
    smtpKeys.map((key) => [key, process.env[key]])
  ) as Record<(typeof smtpKeys)[number], string | undefined>

  process.env.AUTH_URL = "http://localhost:3000"
  process.env.SMTP_HOST = "smtp.gmail.com"
  process.env.SMTP_PORT = "465"
  process.env.SMTP_SECURE = "true"
  process.env.SMTP_USER = "sender@gmail.com"
  process.env.SMTP_PASS = "app-password"
  process.env.EMAIL_FROM = "Taskflow <sender@gmail.com>"

  return () => {
    for (const key of smtpKeys) {
      if (original[key] === undefined) delete process.env[key]
      else process.env[key] = original[key]
    }
  }
}

test("buildVerificationLink points to the activation route with the token", () => {
  assert.equal(
    buildVerificationLink("abc-123", "http://localhost:3000"),
    "http://localhost:3000/api/auth/verify-email?token=abc-123"
  )
})

test("sendVerificationEmail sends the activation email through SMTP", async () => {
  const restoreEnv = configureSmtp()
  let sent: SendMailOptions | undefined
  const mailer: ActivationMailer = {
    sendMail: async (options) => {
      sent = options
    },
  }

  try {
    await sendVerificationEmail(
      { to: "receiver@example.com", token: "abc-123" },
      mailer
    )

    assert.equal(sent?.from, "Taskflow <sender@gmail.com>")
    assert.equal(sent?.to, "receiver@example.com")
    assert.equal(sent?.subject, "Activate your Taskflow account")
    if (!sent || typeof sent.text !== "string" || typeof sent.html !== "string") {
      assert.fail("expected text and HTML bodies")
    }
    assert.match(
      sent.text,
      /http:\/\/localhost:3000\/api\/auth\/verify-email\?token=abc-123/
    )
    assert.match(sent.html, /Activate account/)
  } finally {
    restoreEnv()
  }
})

test("sendVerificationEmail includes the SMTP error message", async () => {
  const restoreEnv = configureSmtp()
  const mailer: ActivationMailer = {
    sendMail: async () => {
      throw new Error("Invalid login: 535-5.7.8 Username and Password not accepted")
    },
  }

  try {
    await assert.rejects(
      sendVerificationEmail({ to: "receiver@example.com", token: "abc-123" }, mailer),
      /Invalid login: 535-5.7.8/
    )
  } finally {
    restoreEnv()
  }
})
