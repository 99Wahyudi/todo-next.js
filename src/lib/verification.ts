import { createHash, randomBytes } from "node:crypto"

export const VERIFICATION_TTL_HOURS = 24

export function createVerificationToken(): string {
  return randomBytes(32).toString("base64url")
}

export function hashVerificationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function verificationExpiry(now = new Date()): Date {
  return new Date(
    now.getTime() + VERIFICATION_TTL_HOURS * 60 * 60 * 1000
  )
}

export function isTokenExpired(expires: Date, now = new Date()): boolean {
  return expires.getTime() <= now.getTime()
}
