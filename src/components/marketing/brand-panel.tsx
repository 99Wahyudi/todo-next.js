import {
  CheckCircle2Icon,
  GripVerticalIcon,
  LayoutGridIcon,
  PlusIcon,
} from "lucide-react"

export function BrandPanel() {
  return (
    <section className="relative isolate flex h-full min-h-[560px] flex-col justify-between overflow-hidden bg-primary p-8 text-primary-foreground sm:p-10">
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 size-80 rounded-full bg-black/10 blur-2xl"
      />

      <div className="relative">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-white/15">
            <LayoutGridIcon className="size-4" />
          </span>
          Taskflow
        </div>

        <h2 className="mt-12 max-w-sm text-3xl font-semibold tracking-tight text-balance">
          Move work forward, one card at a time.
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
          A calm kanban workspace for small teams that need clarity, not another
          dashboard to manage.
        </p>

        <ul className="mt-8 grid gap-3 text-sm">
          <li className="flex items-start gap-2">
            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary-foreground/80" />
            Boards, lists, and cards that stay in order.
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary-foreground/80" />
            Drag-and-drop with server-side persistence.
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary-foreground/80" />
            Server-checked workspace access.
          </li>
        </ul>
      </div>

      <div className="relative mt-10 rounded-xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-sm">
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="text-[11px] font-medium tracking-wider text-primary-foreground/70 uppercase">
            Product launch
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-primary-foreground/80">
            3 lists
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-white/10 p-2">
            <div className="flex items-center justify-between text-[10px] font-medium tracking-wider text-primary-foreground/70 uppercase">
              <span>To do</span>
              <span>2</span>
            </div>
            <div className="mt-2 grid gap-2">
              <PreviewCard title="Design board layout" meta="Today" />
              <PreviewCard title="Invite the team" meta="Tomorrow" />
            </div>
            <div className="mt-2 flex items-center gap-1 rounded-md px-1 py-1 text-[10px] text-primary-foreground/60">
              <PlusIcon className="size-3" />
              Add card
            </div>
          </div>

          <div className="rounded-lg bg-white/10 p-2">
            <div className="flex items-center justify-between text-[10px] font-medium tracking-wider text-primary-foreground/70 uppercase">
              <span>In progress</span>
              <span>1</span>
            </div>
            <div className="mt-2 grid gap-2">
              <PreviewCard title="Build drag and drop" meta="In review" />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-2 text-[10px] text-primary-foreground/70">
          <GripVerticalIcon className="size-3.5" />
          Drag cards across lists to update progress.
        </div>
      </div>
    </section>
  )
}

function PreviewCard({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="rounded-md bg-white p-2 text-[11px] text-foreground shadow-sm">
      <p className="font-medium leading-snug">{title}</p>
      <p className="mt-1 text-[10px] text-muted-foreground">{meta}</p>
    </div>
  )
}
