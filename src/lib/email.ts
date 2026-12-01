import nodemailer from "nodemailer"
import type { SendMailOptions } from "nodemailer"

export type ActivationMailer = {
  sendMail: (options: SendMailOptions) => Promise<unknown>
}

type SmtpConfig = {
  host: string
  port: number
  secure: boolean
  user: string
  pass: string
  from: string
}

function readSmtpConfig(): SmtpConfig | null {
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.EMAIL_FROM

  if (!user || !pass || !from) return null

  return {
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? "465"),
    secure: (process.env.SMTP_SECURE ?? "true").toLowerCase() !== "false",
    user,
    pass,
    from,
  }
}

function createSmtpMailer(config: SmtpConfig): ActivationMailer {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  })
}

export function buildVerificationLink(token: string, baseUrl: string): string {
  const url = new URL("/api/auth/verify-email", baseUrl)
  url.searchParams.set("token", token)
  return url.toString()
}

type SendVerificationEmailInput = {
  to: string
  token: string
}

export async function sendVerificationEmail(
  { to, token }: SendVerificationEmailInput,
  mailer?: ActivationMailer
): Promise<void> {
  const baseUrl = process.env.AUTH_URL ?? "http://localhost:3000"
  const link = buildVerificationLink(token, baseUrl)
  const config = readSmtpConfig()

  if (!config) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[taskflow] Activation link for ${to}: ${link}`)
      return
    }
    throw new Error("Email activation is not configured")
  }

  const transport = mailer ?? createSmtpMailer(config)

  try {
    await transport.sendMail({
      from: config.from,
      to,
      subject: "Activate your Taskflow account",
      text: `Activate your Taskflow account by opening this link:\n\n${link}\n\nThis link expires in 24 hours.`,
      html: `<p>Activate your Taskflow account by opening the link below.</p><p><a href="${link}">Activate account</a></p><p>This link expires in 24 hours.</p>`,
    })
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new Error(`Failed to send activation email: ${detail}`)
  }
}
