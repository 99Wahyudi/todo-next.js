import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRightIcon, LayoutGridIcon } from "lucide-react"

import { BrandPanel } from "@/components/marketing/brand-panel"
import { buttonVariants } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { ensurePersonalWorkspace } from "@/lib/workspace"

export const dynamic = "force-dynamic"

export default async function LandingPage() {
  const session = await auth()

  if (session?.user?.id) {
    const workspace = await ensurePersonalWorkspace(
      session.user.id,
      session.user.name,
      session.user.email ?? ""
    )
    redirect(`/${workspace.slug}`)
  }

  return (
    <main className="flex flex-1 flex-col bg-background">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LayoutGridIcon className="size-4" />
          </span>
          Taskflow
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Sign in
          </Link>
          <Link href="/register" className={buttonVariants({ size: "sm" })}>
            Get started
          </Link>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(380px,480px)] lg:gap-16 lg:pt-12">
        <div className="max-w-xl">
          <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-[11px] font-medium tracking-wider text-accent-foreground uppercase">
            Kanban for small teams
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Keep tasks, owners, and progress in one place.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Taskflow is a compact project board for study groups, early
            startups, and small communities. Create boards, move cards between
            lists, and keep the order exactly where you left it.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className={buttonVariants({ size: "lg", className: "gap-2" })}
            >
              Open Taskflow
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Try the demo account
            </Link>
          </div>

          <dl className="mt-10 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
            <div className="space-y-1">
              <dt className="text-sm font-medium">Boards and lists</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                Shape a workspace around the way your team already works.
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-sm font-medium">Drag to move</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                Move cards within a list or across lists; order is stored.
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-sm font-medium">Checked access</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                Every mutation validates the session and workspace membership.
              </dd>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-[2rem] bg-primary/5 blur-2xl"
          />
          <div className="relative overflow-hidden rounded-2xl border border-border shadow-2xl">
            <BrandPanel />
          </div>
        </div>
      </section>
    </main>
  )
}
