# Taskflow — Tahap 1 Design

Tanggal: 19 November 2026
Status: Disetujui

## Tujuan

Membangun fondasi Taskflow (kanban full-stack) yang bisa didemokan: login, login pertama membuat workspace pribadi, CRUD board/list/kartu, dan drag-and-drop dengan urutan tersimpan di PostgreSQL lokal.

## Cakupan

Dibangun:
- Next.js App Router + TypeScript strict + Tailwind + shadcn/ui
- Prisma + PostgreSQL 18 lokal, migrasi, seed demo
- Auth.js v5: dev credentials + Google/GitHub opsional
- Workspace otomatis saat login pertama
- CRUD board, list, kartu (F1, F3-F6)
- Drag-and-drop kartu antar list + urutan list (fractional index)
- Loading/empty/error states, dasar responsif

Ditunda: undangan/peran UI (F7-F8), penugasan, label/tenggat/checklist, komentar, activity log, real-time, pencarian, dark mode, notifikasi, Playwright, deployment.

## Keputusan

- Data flow Server-first: Server Components + Prisma, mutasi lewat Server Actions + Zod + revalidatePath. TanStack Query ditunda ke Tahap 4.
- Sesi JWT (wajib untuk Credentials), PrismaAdapter untuk akun OAuth.
- Dev login hanya aktif bila `AUTH_DEV_LOGIN=true` dan bukan production; password di-hash bcrypt.
- Proteksi route di `(app)/layout.tsx` lewat `auth()`, bukan middleware.
- Setiap Server Action: Zod → sesi → membership → tulis DB.
- Tahap 1 hanya menegakkan keanggotaan; pembedaan peran menyusul Tahap 2.
- Posisi list/kartu memakai `fractional-indexing`; client mengirim `targetIndex`, server menghitung posisi dari tetangga sebenarnya dalam transaksi.
- Prisma dipin 6.19.3 karena `@auth/prisma-adapter` belum mendukung Prisma 7/8.
- UI berbahasa Inggris.
- `PRD.md` root dipindah ke `docs/PRD.md`.

## Model Data

- `User`, `Account`, `Session`, `VerificationToken` (Auth.js), plus `User.passwordHash`.
- `Workspace(id, name, slug)`
- `Membership(id, userId, workspaceId, role OWNER|ADMIN|MEMBER)` unique `[userId, workspaceId]`
- `Board(id, workspaceId, name)`
- `List(id, boardId, title, position)`
- `Card(id, listId, title, description?, position)`
- Cascade delete dari Workspace → Board → List → Card.

## Rute

- `/` landing statis
- `/login` login (provider terkonfigurasi saja)
- `/[workspaceSlug]` daftar board
- `/[workspaceSlug]/boards/[boardId]` papan kanban

## DnD dan Urutan

dnd-kit (`DndContext`, `SortableContext`, `DragOverlay`, keyboard sensor). Drop → optimistic reorder → `moveCard(cardId, targetListId, targetIndex)` / `reorderList(...)`. Server menghitung `generateKeyBetween(prev, next)` dari query terurut di transaksi. Index di-clamp; posisi duplikat/tidak valid memicu reindex transaksional. Gagal → rollback + toast.

## Verifikasi

- `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build`.
- Checklist manual: login → workspace otomatis → CRUD board/list/card → drag dalam/antar/kosong → reload persisten → akses workspace lain 404.

## Risiko

- Auth.js v5 masih beta; fallback versi/Next 15 bila perlu.
- Prisma 6 + PG18; fallback PG16 @5432 bila driver bermasalah.
- Scaffold dilakukan di folder temp karena root sudah berisi PRD.md.
