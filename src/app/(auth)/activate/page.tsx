import Link from "next/link"
import {
  ArrowRightIcon,
  CircleCheckIcon,
  LayoutGridIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { BrandPanel } from "@/components/marketing/brand-panel"
import { buttonVariants } from "@/components/ui/button"
import { parseActivationStatus } from "@/lib/activation"

type ActivationPageProps = {
  searchParams: Promise<{ status?: string | string[] }>
}

export const dynamic = "force-dynamic"

export default async function ActivationPage({
  searchParams,
}: ActivationPageProps) {
  const { status } = await searchParams
  const activated = parseActivationStatus(status) === "success"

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

          <div
            className={`mt-8 flex size-12 items-center justify-center rounded-full lg:mt-0 ${
              activated
                ? "bg-emerald-500/10 text-emerald-700"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {activated ? (
              <CircleCheckIcon className="size-6" />
            ) : (
              <TriangleAlertIcon className="size-6" />
            )}
          </div>

          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            {activated ? "Account activated" : "Activation link is invalid"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {activated
              ? "Your email is confirmed. Sign in to create your first workspace."
              : "This link is invalid, expired, or was already used. Request a new activation email to continue."}
          </p>

          <div className="mt-6 grid gap-3">
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              Sign in
              <ArrowRightIcon />
            </Link>
            {activated ? null : (
              <Link
                href="/register"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Resend activation email
              </Link>
            )}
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
