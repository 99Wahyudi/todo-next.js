import { activationPath } from "@/lib/activation"
import { consumeVerificationToken } from "@/lib/verification-store"

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? ""
  const activated = token ? await consumeVerificationToken(token) : false
  const redirectTo = activationPath(activated ? "success" : "invalid")

  return Response.redirect(new URL(redirectTo, request.url))
}
