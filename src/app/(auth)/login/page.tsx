import Link from "next/link"
import { redirect } from "next/navigation"
import { LayoutGridIcon } from "lucide-react"

import { BrandPanel } from "@/components/marketing/brand-panel"
import { auth, authOptions } from "@/lib/auth"

import { LoginForm } from "./login-form"

export const dynamic = "force-dynamic"

export default async function LoginPage() {
  const session = await auth()
  if (session?.user) {
    redirect("/")
  }

  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(420px,520px)]">
      <div className="hidden lg:block">
        <BrandPanel />
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight lg:hidden"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LayoutGridIcon className="size-4" />
            </span>
            Taskflow
          </Link>

          <h1 className="mt-8 text-2xl font-semibold tracking-tight lg:mt-0">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to continue to your boards.
          </p>

          <div className="mt-6">
            <LoginForm
              devEnabled={authOptions.devLoginEnabled}
              hasGoogle={authOptions.hasGoogle}
              hasGithub={authOptions.hasGithub}
            />
          </div>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            Your personal workspace is created automatically the first time you
            sign in.
          </p>
        </div>
      </div>
    </main>
  )
}
