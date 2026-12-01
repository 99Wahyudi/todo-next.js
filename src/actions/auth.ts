"use server"

import { Prisma } from "@prisma/client"
import bcrypt from "bcryptjs"
import { AuthError } from "next-auth"

import { signIn, signOut } from "@/lib/auth"
import { needsActivationEmail } from "@/lib/activation"
import { db } from "@/lib/db"
import { sendVerificationEmail } from "@/lib/email"
import { registerEmailSchema, registerSchema } from "@/lib/validations/auth"
import { issueVerificationToken } from "@/lib/verification-store"

export type LoginState = { error: string }
export type RegisterState = {
  error: string
  success: string
}

async function sendActivationEmail(email: string): Promise<void> {
  const token = await issueVerificationToken(email)
  await sendVerificationEmail({ to: email, token })
}

export async function loginWithCredentials(
  _previous: LoginState,
  formData: FormData
): Promise<LoginState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/",
    })
    return { error: "" }
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "Invalid email or password, or account not activated.",
      }
    }
    throw error
  }
}

export async function registerAction(
  _previous: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  })

  if (!parsed.success) {
    return { error: "Please check the registration form.", success: "" }
  }

  const { name, email, password } = parsed.data
  const existing = await db.user.findUnique({ where: { email } })

  if (existing) {
    if (needsActivationEmail(existing)) {
      try {
        await sendActivationEmail(email)
      } catch (error) {
        console.error("Activation email failed", error)
        return {
          error: "Unable to send activation email. Try again later.",
          success: "",
        }
      }
    }

    return {
      error: "",
      success:
        "If this email needs activation, we sent a link. Check your inbox.",
    }
  }

  const passwordHash = await bcrypt.hash(password, 12)

  try {
    await db.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        error: "",
        success:
          "If the email can be registered, we sent an activation link. Check your inbox.",
      }
    }
    throw error
  }

  try {
    await sendActivationEmail(email)
  } catch (error) {
    console.error("Activation email failed", error)
    return {
      error: "Unable to send activation email. Try again later.",
      success: "",
    }
  }

  return {
    error: "",
    success:
      "Activation email sent. Check your inbox before signing in.",
  }
}

export async function resendVerificationAction(
  _previous: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const parsed = registerEmailSchema.safeParse(formData.get("email"))
  if (!parsed.success) {
    return { error: "Enter a valid email address.", success: "" }
  }

  const email = parsed.data
  const user = await db.user.findUnique({ where: { email } })
  if (!needsActivationEmail(user)) {
    return {
      error: "",
      success:
        "If that email needs activation, we sent a new link.",
    }
  }

  try {
    await sendActivationEmail(email)
  } catch (error) {
    console.error("Activation email failed", error)
    return {
      error: "Unable to send activation email. Try again later.",
      success: "",
    }
  }

  return {
    error: "",
    success: "If that email needs activation, we sent a new link.",
  }
}

export async function loginWithProvider(formData: FormData): Promise<void> {
  const provider = String(formData.get("provider") ?? "")
  if (provider !== "google" && provider !== "github") return

  try {
    await signIn(provider, { redirectTo: "/" })
  } catch (error) {
    if (error instanceof AuthError) {
      return
    }
    throw error
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" })
}
