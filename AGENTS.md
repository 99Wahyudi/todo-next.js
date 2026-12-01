<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Taskflow — Agent Rules

Project: full-stack kanban app (Next.js App Router, Prisma, Auth.js, dnd-kit).
Read `docs/PRD.md` and the latest plan in `docs/superpowers/plans/` before coding.

## Work rules

- Work on one requirement (F1–F17) per session or prompt.
- Before writing code, state the files to change and a short plan.
- After changes run `npm run lint`, `npm run typecheck`, `npm run test:unit`, and `npm run build`; fix errors before reporting.
- Small, frequent commits when the user asks; Conventional Commits format (`feat(card): add drag and drop`).
- Do not add dependencies without approval; explain why first.
- Do not change `prisma/schema.prisma` without a migration and an impact note.

## Code conventions

- TypeScript strict, no `any`; derive types from Prisma and Zod.
- Components are Server Components by default; add `"use client"` only for interaction.
- All mutations go through Server Actions in `src/actions/`. Every action must: (1) validate with Zod, (2) read the session, (3) check workspace membership/role, (4) write to the database.
- Database access only through the singleton in `src/lib/db.ts`.
- List/card ordering uses `fractional-indexing`; never rewrite every row to move one card.
- Secrets only in `.env`; keep `.env.example` free of real values.

## Definition of done (per requirement)

- Works in the browser on desktop and mobile.
- Loading, empty, and error states exist.
- Lint, typecheck, unit tests, and build pass without new warnings.
- Permission checks tested manually: a Member cannot perform Admin actions once roles exist.
- README updated for new features or environment variables.
