# Taskflow

A small Trello/Linear-style kanban app built as a full-stack portfolio project.

## Stage 1 scope

- Sign in with email/password or a development credentials account (Google/GitHub optional)
- Register with email/password and activate the account via email before first sign-in
- A personal workspace is created on first sign-in
- Create, rename, and delete boards
- Create, rename, reorder, and delete lists
- Create, edit, and delete cards (title + description)
- Drag cards within and between lists; ordering persists in PostgreSQL

Later stages (not implemented yet): invitations and roles UI, assignments, labels, due dates, checklists, comments, activity log, optimistic UI polish, real-time, search, dark mode, notification emails, Playwright tests, deployment.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui (Base UI)
- Prisma 6 + PostgreSQL
- Auth.js 5 (Credentials + optional Google/GitHub)
- dnd-kit + fractional-indexing
- Zod

## Local setup

1. Create a PostgreSQL database and application role (PostgreSQL 18 local, port 5433):
   ```sql
   CREATE ROLE taskflow_app LOGIN PASSWORD '<password>' CREATEDB;
   CREATE DATABASE taskflow OWNER taskflow_app;
   ```
   `CREATEDB` is needed locally so `prisma migrate dev` can create its shadow
   database. If the role already exists:
   ```sql
   ALTER ROLE taskflow_app WITH LOGIN PASSWORD '<password>' CREATEDB;
   ```
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `AUTH_SECRET`, and the dev login values. For account activation email, fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM`; if the SMTP values are empty in development, activation links are printed in the server console.
   Generate `AUTH_SECRET` with:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
3. Install and prepare the database:
   ```bash
   npm install
   npx prisma migrate dev
   npx prisma db seed
   ```
4. Start the app:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000 and sign in with the dev account from `.env`
   (default `dev@taskflow.local` / `devpassword123`), or create a new account at
   `/register`.

## Registration

Registration requires account activation by email before sign-in. Users submit
name, email, and password; Taskflow stores a bcrypt hash, creates a single-use
token valid for 24 hours, and emails an activation link. Opening the link shows
a confirmation page at `/activate`; the user then signs in at `/login`. The
form on `/register` can resend an activation link. In development without
SMTP credentials, copy the link from the server console and open it.

Activation email is sent over SMTP with Nodemailer. For Gmail, enable 2-Step
Verification, create a 16-character App Password, and use it as `SMTP_PASS`;
the normal account password will not work. Gmail is fine for local demos but
has daily sending limits and weaker deliverability. For production, use a
transactional email provider or a verified sender domain. Failed sends are
logged in the server console with the SMTP error detail.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript without emit
- `npm run test:unit` — unit tests for ordering, validation, activation, and email

## Documentation

- `docs/PRD.md` — product requirements
- `docs/ERD.md` — database diagram
- `docs/superpowers/specs/` — approved design notes
- `docs/superpowers/plans/` — implementation plans
