# Taskflow Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native chosen). Steps use checkbox syntax.

**Goal:** A full-stack kanban app that can log in, create boards/lists/cards, and persist drag-and-drop ordering in local PostgreSQL.

**Architecture:** Next.js App Router Server Components read Prisma directly; mutations run through Zod-validated Server Actions with membership checks; drag-and-drop uses dnd-kit with local optimistic updates and rollback.

**Tech Stack:** Next.js 16.4.6, React 19, TypeScript strict, Tailwind 4.3.5, shadcn/ui 4.23, Prisma 6.19.3 + PostgreSQL 18 local, Auth.js 5.0.0-beta.32, zod 4.6.7, dnd-kit, fractional-indexing 4.0.0, bcryptjs 3.0.3, tsx 4.23.15.

**Spec:** `docs/PRD.md`, `docs/superpowers/specs/2026-11-19-taskflow-stage-1-design.md`

## Global Constraints

- TypeScript `strict: true`, no `any`; types derived from Prisma/Zod.
- All mutations in `src/actions/`; order: Zod → session → membership → DB write.
- One Prisma instance in `src/lib/db.ts`.
- List/card ordering uses `fractional-indexing`; do not reindex everything when moving one card.
- Secrets only in `.env` (gitignored); `.env.example` has names only.
- UI copy in English; PRD/docs may be Indonesian.
- No new dependencies beyond the list without approval.
- No commits until explicitly requested; `git init` allowed.
- Pin Prisma 6.19.3 (Auth.js adapter supports Prisma <=6; latest is 8 RC).
- `next-auth` 5.0.0-beta.32 (supports Next 16).

## Review Focus

1. Drop into empty list / between duplicate positions → valid key, stable order.
2. Stale `targetIndex` from concurrent changes → clamped, no crash, recomputed from DB.
3. Board/workspace owned by another user → 404, no data leak.
4. Unconfigured OAuth provider / dev login in production → hidden button, dev login disabled.
5. Empty/whitespace/oversized names → Zod rejects, no DB write.

---

## Task 1 — Scaffold, tooling, base docs

**Files:** `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `src/app/{layout,page,globals.css}`, `.gitignore`, `.env.example`, `AGENTS.md`, `README.md`, `docs/PRD.md`, spec docs.

- [ ] `git init` (no commit).
- [ ] Scaffold in `C:\Users\ACER\AppData\Local\Temp\opencode\taskflow-scaffold`:
  `npx create-next-app@16.4.6 . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`
- [ ] Copy scaffold (without `node_modules`, `.git`) into project; `npm install`.
- [ ] Install: `next-auth@5.0.0-beta.32 @auth/prisma-adapter@2.11.3 @prisma/client@6.19.3 zod@4.6.7 @dnd-kit/core@6.3.1 @dnd-kit/sortable@10.0.0 @dnd-kit/modifiers@9.0.0 @dnd-kit/utilities fractional-indexing@4.0.0 bcryptjs@3.0.3` and `-D prisma@6.19.3 tsx@4.23.15 @types/bcryptjs`.
- [ ] `npx shadcn@4.23.0 init` then add `button dialog input textarea label alert-dialog dropdown-menu sonner skeleton`.
- [ ] Scripts: `typecheck` = `tsc --noEmit`; `test:unit` = `node --import tsx --test src/lib/position.test.ts src/lib/validations/validations.test.ts`; `postinstall` = `prisma generate`.
- [ ] `next.config.ts`: `serverExternalPackages: ["@prisma/client"]` if build warns.
- [ ] Move `PRD.md` → `docs/PRD.md`; write `AGENTS.md` (PRD section 10), `.env.example`, README, spec doc.
- [ ] Verify `npm run dev` renders; `npm run typecheck` passes.

**Interfaces:** `@/*` alias; scripts `dev/build/lint/typecheck/test:unit`.

---

## Task 2 — PostgreSQL, Prisma schema, migration, seed

**Files:** `.env`, `.env.example`, `prisma/schema.prisma`, `prisma/seed.ts`, `docs/ERD.md`

**Input needed:** `postgres` password for PG18 @5433, or a ready `DATABASE_URL` created via pgAdmin.

- [ ] Create DB:
  ```sql
  CREATE ROLE taskflow_app LOGIN PASSWORD '<chosen>';
  CREATE DATABASE taskflow OWNER taskflow_app;
  ```
- [ ] `.env`:
  `DATABASE_URL="postgresql://taskflow_app:<password>@localhost:5433/taskflow?schema=public"`
  `AUTH_SECRET="<node crypto.randomBytes(32)>"`, `AUTH_URL="http://localhost:3000"`, `AUTH_DEV_LOGIN="true"`, `DEV_USER_EMAIL="dev@taskflow.local"`, `DEV_USER_PASSWORD="devpassword123"`, empty Google/GitHub vars.
- [ ] Schema exactly as designed: `Role`, `User` (passwordHash), `Account`, `Session`, `VerificationToken`, `Workspace`, `Membership`, `Board`, `List`, `Card`; cascade deletes; indexes `[workspaceId]`, `[boardId, position]`, `[listId, position]`; unique `[userId, workspaceId]`, `provider+providerAccountId`, `slug`.
- [ ] `npx prisma migrate dev --name init`.
- [ ] `prisma/seed.ts` idempotent: dev user (OWNER demo), teammate (MEMBER demo), outsider (OWNER outside workspace); demo board `Product Launch` with `To do`, `In progress`, `Done` and cards; sequential fractional positions.
- [ ] `package.json` prisma seed config `tsx prisma/seed.ts`; `npx prisma db seed`.
- [ ] `docs/ERD.md` Mermaid diagram.
- [ ] Verify Prisma Studio shows users/workspaces/boards.

**Interfaces:** Prisma models above; `Role`; `position: string`.

---

## Task 3 — Auth.js, login, route protection, auto workspace

**Files:** `src/lib/db.ts`, `src/lib/auth.ts`, `src/lib/workspace.ts`, `src/types/next-auth.d.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `src/actions/auth.ts`, `src/app/(auth)/login/{page,login-form}.tsx`, `src/app/(app)/{layout,page}.tsx`, `src/app/layout.tsx`

- [ ] `db.ts` singleton.
- [ ] `auth.ts`: PrismaAdapter, JWT sessions, credentials provider gated by `AUTH_DEV_LOGIN && NODE_ENV !== "production"`, Google/GitHub only when env pairs exist, jwt/session callbacks attach `user.id`, `pages.signIn = "/login"`.
- [ ] `next-auth.d.ts` augments `Session.user.id`.
- [ ] auth route exports `{ GET, POST } = handlers`.
- [ ] `actions/auth.ts`: credentials login via `signIn("credentials", formData)`, `AuthError` → `{ error: "Invalid email or password" }`; provider login; `logoutAction`.
- [ ] Login page/form with `useActionState`; OAuth buttons only when configured.
- [ ] `workspace.ts`: `slugify`, `ensurePersonalWorkspace(userId, name, email)` returns first membership or creates workspace + OWNER membership in a transaction, handles P2002.
- [ ] `(app)/layout.tsx` redirects unauthenticated to `/login`, calls ensurePersonalWorkspace.
- [ ] `(app)/page.tsx` redirects to first workspace slug.
- [ ] Root layout renders `<Toaster />`.
- [ ] Verify dev login → redirect, DB rows created, logout, protected redirect, unconfigured provider hidden.

**Interfaces:** `auth/signIn/signOut`; `ensurePersonalWorkspace(...): Promise<{ workspace: { slug: string } }>`; `slugify(name)`.

---

## Task 4 — Errors, permissions, validations, positions (TDD)

**Files:** `src/lib/errors.ts`, `src/lib/permissions.ts`, `src/lib/position.ts`, `src/lib/position.test.ts`, `src/lib/validations/{board,list,card}.ts`, `src/lib/validations/validations.test.ts`

- [ ] Write failing `position.test.ts` (empty list, beginning/between/end ordering, clamping).
- [ ] Run `npm run test:unit` → FAIL (module missing).
- [ ] Implement:
  ```ts
  import { generateKeyBetween } from "fractional-indexing"
  export type Positioned = { position: string }
  export function computePosition(items: Positioned[], index: number): string {
    const clamped = Math.max(0, Math.min(index, items.length))
    return generateKeyBetween(items[clamped - 1]?.position ?? null, items[clamped]?.position ?? null)
  }
  export function appendPosition(items: Positioned[]): string {
    return generateKeyBetween(items.at(-1)?.position ?? null, null)
  }
  ```
- [ ] Write failing validation tests (empty/whitespace/oversized names, negative index), then implement Zod schemas: board name 1-100, workspaceSlug 1-80; list title 1-100, targetIndex int >=0; card title 1-200, description <=5000 optional.
- [ ] `errors.ts`: `AppError`, `NotFoundError`, `ForbiddenError`, `UnauthorizedError`, `ValidationError`, `toActionResult`.
- [ ] `permissions.ts`: `requireUser`, `requireMembership`, `requireWorkspaceBySlug`, `requireBoardAccess` using membership-filtered `findFirst`; non-member → NotFoundError.
- [ ] Verify `npm run test:unit` green and `npm run typecheck` clean.

**Interfaces:** `computePosition`, `appendPosition`; `ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }`; `require*` functions; schemas.

---

## Task 5 — Board CRUD + workspace page

**Files:** `src/actions/board.ts`, `src/app/(app)/[workspaceSlug]/page.tsx`, `src/components/board/create-board-dialog.tsx`, `src/components/workspace/board-menu.tsx`

- [ ] Actions `createBoard`, `renameBoard`, `deleteBoard` with Zod → requireUser → workspace/board access → write → revalidatePath. Stage 1 checks membership only.
- [ ] Workspace page: require user + workspace; boards ordered by `updatedAt desc`; empty state; create button.
- [ ] Create dialog with `useTransition`, toast on error/success.
- [ ] Board menu: rename dialog + AlertDialog delete.
- [ ] Verify create/rename/delete persists; outsider access → 404.

**Interfaces:** action signatures return `ActionResult<{ id: string }>` / `ActionResult`.

---

## Task 6 — List & card CRUD + board page

**Files:** `src/actions/list.ts`, `src/actions/card.ts`, `src/app/(app)/[workspaceSlug]/boards/[boardId]/page.tsx`, `src/components/board/{board-header,board-canvas,list-column,trello-card,card-dialog}.tsx`

- [ ] List actions: `createList` (appendPosition), `renameList`, `deleteList`, `reorderList` (neighbor-based).
- [ ] Card actions: `createCard` (appendPosition), `updateCard`, `deleteCard`; `moveCard` in Task 7.
- [ ] Board page single membership-filtered query with ordered lists/cards → `notFound()` if null.
- [ ] `BoardCanvas` (client, static until Task 7) renders horizontal columns; `ListColumn` add card; `TrelloCard` opens `CardDialog` (title/description/save/delete).
- [ ] Verify CRUD persists; cross-workspace board → 404.

**Interfaces:** `BoardCanvas` props `{ workspaceSlug, board: { id, name, lists: { id, title, position, cards: { id, title, description, position }[] }[] } }`.

---

## Task 7 — Drag-and-drop + server ordering

**Files:** `src/actions/card.ts` (`moveCard`), `src/actions/list.ts` (`reorderList`), `src/components/board/{board-canvas,list-column,trello-card}.tsx`

- [ ] `moveCard({ cardId, targetListId, targetIndex })` in a transaction: load card/list/workspace, verify membership; load target list on same board; siblings excluding card ordered by position+id; clamp index; computePosition with duplicate-position fallback reindex; update card; revalidate.
- [ ] `reorderList` same pattern for lists.
- [ ] Client DnD: sensors (Pointer activation distance 5, Keyboard sortableKeyboardCoordinates), closestCorners, horizontal list sortable + vertical card sortable, DragOverlay, local state synced from props, snapshot rollback + toast on failure, announcements/aria labels.
- [ ] Verify within list, across lists, empty list, top/bottom, reload persistence; simulated failure restores card.

**Interfaces:** `moveCard(input)`, `reorderList(input)` → `Promise<ActionResult>`.

---

## Task 8 — Loading, empty, error, responsive

**Files:** board `loading.tsx`, `error.tsx`, workspace `not-found.tsx`, Tailwind styles

- [ ] Board/workspace skeletons.
- [ ] Client error boundary with retry.
- [ ] Empty states for no boards/lists/cards/workspaces.
- [ ] 360px+ responsive: horizontal board scroll, 280px columns, scrollable dialogs, 44px touch targets.
- [ ] Visible keyboard focus and adequate contrast.
- [ ] Verify 360/768/1440 widths.

---

## Task 9 — Final verification + docs

**Files:** `README.md`, `AGENTS.md`, `docs/ERD.md`, `.env.example`

- [ ] `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build` all clean.
- [ ] Manual checklist: dev login → auto workspace; create board/lists/cards; drag within/across/empty; reload persists; rename/delete; outsider board/workspace 404; logout and protected redirect.
- [ ] README: features, stack/versions, DB setup, `.env`, migrate/seed/dev, demo account, Stage 2-5 limitations.
- [ ] `.env.example` names only; ERD final; AGENTS.md rules.
- [ ] Report real command output.

---

## Open Inputs

1. `postgres` password for PG18 @5433, or a ready `DATABASE_URL` via pgAdmin.
2. Optional OAuth credentials (Google/GitHub). Dev login works without them.
