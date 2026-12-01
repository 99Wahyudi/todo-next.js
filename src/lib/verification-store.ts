import { db } from "@/lib/db"

import {
  createVerificationToken,
  hashVerificationToken,
  isTokenExpired,
  verificationExpiry,
} from "./verification"

export async function issueVerificationToken(email: string): Promise<string> {
  const token = createVerificationToken()

  await db.$transaction([
    db.verificationToken.deleteMany({ where: { identifier: email } }),
    db.verificationToken.create({
      data: {
        identifier: email,
        token: hashVerificationToken(token),
        expires: verificationExpiry(),
      },
    }),
  ])

  return token
}

export async function consumeVerificationToken(token: string): Promise<boolean> {
  const tokenHash = hashVerificationToken(token)
  const record = await db.verificationToken.findUnique({
    where: { token: tokenHash },
  })

  if (!record) return false

  if (isTokenExpired(record.expires)) {
    await db.verificationToken.delete({ where: { token: tokenHash } })
    return false
  }

  const user = await db.user.findUnique({
    where: { email: record.identifier },
  })

  if (!user) {
    await db.verificationToken.delete({ where: { token: tokenHash } })
    return false
  }

  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    }),
    db.verificationToken.delete({ where: { token: tokenHash } }),
  ])

  return true
}
