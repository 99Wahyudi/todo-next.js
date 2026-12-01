export type ActivationStatus = "success" | "invalid"

export function parseActivationStatus(
  value: string | string[] | undefined
): ActivationStatus {
  return value === "success" ? "success" : "invalid"
}

export function activationPath(status: ActivationStatus): string {
  return `/activate?status=${status}`
}

export function needsActivationEmail(
  user: { emailVerified: Date | null } | null
): boolean {
  return Boolean(user && !user.emailVerified)
}
