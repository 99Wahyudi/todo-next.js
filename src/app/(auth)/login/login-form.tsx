"use client"

import { useActionState } from "react"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { loginWithCredentials, loginWithProvider } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type LoginFormProps = {
  devEnabled: boolean
  hasGoogle: boolean
  hasGithub: boolean
}

export function LoginForm({
  devEnabled,
  hasGoogle,
  hasGithub,
}: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginWithCredentials, {
    error: "",
  })

  const hasProvider = hasGoogle || hasGithub

  return (
    <div className="grid gap-5">
      <form
        action={formAction}
        className="grid gap-4 rounded-xl border border-border bg-card p-4 shadow-sm"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Email and password
          </span>
          {devEnabled ? (
            <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
              Dev prefilled
            </span>
          ) : null}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={devEnabled ? "dev@taskflow.local" : undefined}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            defaultValue={devEnabled ? "devpassword123" : undefined}
            required
          />
        </div>

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            {state.error}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Signing in..." : "Sign in"}
          <ArrowRightIcon />
        </Button>
      </form>

      {hasProvider ? (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or continue with
          <span className="h-px flex-1 bg-border" />
        </div>
      ) : null}

      {hasGoogle ? (
        <form action={loginWithProvider}>
          <input type="hidden" name="provider" value="google" />
          <Button type="submit" variant="outline" size="lg" className="w-full">
            Continue with Google
          </Button>
        </form>
      ) : null}

      {hasGithub ? (
        <form action={loginWithProvider}>
          <input type="hidden" name="provider" value="github" />
          <Button type="submit" variant="outline" size="lg" className="w-full">
            Continue with GitHub
          </Button>
        </form>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-foreground underline">
          Create one
        </Link>
      </p>
    </div>
  )
}
