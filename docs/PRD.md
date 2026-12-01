# PRD Taskflow - Aplikasi Manajemen Proyek

3 November 2026

## 1. Ringkasan

Taskflow adalah aplikasi manajemen proyek berbasis papan kanban (mirip Trello/Linear versi mini) yang dibuat dengan Next.js sebagai proyek portofolio. Tim dapat membuat board, memindahkan kartu tugas dengan drag-and-drop, berkolaborasi dalam workspace, dan melihat riwayat aktivitas.

**Masalah:** tim kecil dan mahasiswa sering melacak tugas lewat chat atau spreadsheet, sehingga status tugas, penanggung jawab, dan tenggat tidak terlihat dalam satu tempat.

**Tujuan proyek:** menunjukkan kemampuan full-stack modern, yaitu rendering Next.js, desain database relasional, autentikasi, otorisasi berbasis peran, optimistic UI, dan real-time. Pembayaran sengaja tidak dimasukkan.

## 2. Target pengguna

Tiga peran pengguna, sesuai peran di dalam workspace.

| Persona | Kebutuhan utama | Hak akses |
| --- | --- | --- |
| Owner (pembuat workspace) | Mengatur tim dan melihat seluruh progres | Semua, termasuk hapus workspace dan ubah peran |
| Admin (ketua tim) | Mengelola board dan mengundang anggota | Kelola board, undang dan keluarkan anggota |
| Member (anggota tim) | Melihat tugas miliknya dan memperbarui status | Buat dan ubah kartu, komentar |

Pengguna utama yang disasar adalah tim kecil 2 sampai 10 orang, seperti kelompok tugas kuliah, tim startup awal, atau komunitas.

## 3. Tujuan dan ruang lingkup

Proyek dianggap berhasil jika alur inti berjalan mulus dan siapa pun dapat meng-clone repo GitHub lalu menjalankannya secara lokal mengikuti README.

**Tujuan**

- Pengguna dapat membuat board, list, dan kartu, lalu memindahkannya dengan drag-and-drop dengan urutan tersimpan.
- Beberapa pengguna dapat berkolaborasi dalam satu workspace dengan peran yang berbeda.
- Perubahan pada board terlihat oleh anggota lain tanpa memuat ulang halaman.
- Kode rapi, terdokumentasi, dan siap diunggah ke GitHub. Deployment dikerjakan terpisah (bagian 12).

**Di luar ruang lingkup**

- Pembayaran, langganan, dan penagihan.
- Aplikasi mobile native (cukup web responsif).
- Integrasi pihak ketiga seperti Slack atau Google Calendar.
- Pelacakan waktu, laporan lanjutan, dan fitur AI.

## 4. Kebutuhan fungsional

Prioritas memakai skala MoSCoW: Must (wajib untuk rilis pertama), Should (penting), Could (jika waktu cukup).

| ID | Modul | Kebutuhan | Prioritas |
| --- | --- | --- | --- |
| F1 | Autentikasi | Login dengan Google/GitHub dan sesi aman | Must |
| F1a | Autentikasi | Registrasi email/password dengan aktivasi akun lewat email sebelum login | Must |
| F2 | Workspace | Membuat workspace dan melihat daftar workspace milik pengguna | Must |
| F3 | Board | Membuat, mengubah nama, dan menghapus board | Must |
| F4 | List | Membuat, mengubah nama, mengurutkan, dan menghapus list | Must |
| F5 | Kartu | Membuat, mengubah, dan menghapus kartu (judul, deskripsi) | Must |
| F6 | Drag-and-drop | Memindahkan kartu antar list dan mengurutkan ulang, urutan tersimpan | Must |
| F7 | Anggota | Mengundang anggota lewat email atau tautan undangan | Should |
| F8 | Peran | Owner, Admin, dan Member dengan pengecekan izin di server | Should |
| F9 | Penugasan | Menugaskan anggota ke kartu | Should |
| F10 | Detail kartu | Label, tenggat, dan checklist | Should |
| F11 | Komentar | Komentar pada kartu | Should |
| F12 | Activity log | Riwayat siapa mengubah apa pada board | Should |
| F13 | Optimistic UI | Kartu berpindah instan dan kembali jika penyimpanan gagal | Should |
| F14 | Real-time | Perubahan antar pengguna muncul tanpa muat ulang | Could |
| F15 | Pencarian dan filter | Cari kartu dan filter berdasarkan label atau penanggung jawab | Could |
| F16 | Tampilan | Dark mode dan tampilan responsif di HP | Could |
| F17 | Notifikasi email | Email saat ditugaskan atau saat tenggat dekat | Could |

## 5. Kebutuhan non-fungsional

| Aspek | Target |
| --- | --- |
| Performa | Skor Lighthouse performance di atas 90 pada halaman utama; drag kartu terasa instan (di bawah 100 ms di sisi klien) |
| Keamanan | Semua mutasi divalidasi dengan Zod dan dicek izinnya di server; pengguna hanya mengakses workspace tempat ia menjadi anggota |
| Integritas data | Penghapusan berantai (cascade) dikonfigurasi di database; urutan kartu memakai fractional index agar tidak perlu memperbarui banyak baris |
| Aksesibilitas | Navigasi keyboard untuk aksi utama, kontras warna memadai, label ARIA pada kontrol interaktif |
| Responsif | Dapat dipakai di layar 360 px ke atas |
| Kualitas kode | TypeScript strict, lint bersih, minimal satu alur utama diuji dengan Playwright |

## 6. Alur pengguna utama

Alur inti dari pengguna baru sampai kartu selesai dikerjakan.

1. Pengguna mendaftar dengan email/password atau masuk dengan akun Google/GitHub.
2. Untuk registrasi, pengguna membuka link aktivasi yang dikirim lewat email.
3. Pengguna melihat halaman konfirmasi aktivasi, lalu masuk lewat halaman login.
4. Pengguna membuat workspace pertama dan memberi nama.
5. Pengguna membuat board, lalu menambahkan list seperti To do, In progress, dan Done.
6. Pengguna menambahkan kartu ke list dan mengisi judul serta deskripsi.
7. Pengguna mengundang anggota tim, yang bergabung sebagai Member.
8. Admin menugaskan kartu ke anggota dan menetapkan label serta tenggat.
9. Anggota menyeret kartu antar list sesuai progres; urutan baru tersimpan dan terlihat oleh yang lain.
10. Tim memantau perubahan lewat komentar dan activity log.

## 7. Tech stack dan keputusan arsitektur

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Server Components dan Server Actions dalam satu codebase |
| UI | Tailwind CSS + shadcn/ui | Tampilan rapi dengan cepat dan mudah disesuaikan |
| Database | PostgreSQL (Neon) | Relasional, gratis untuk demo, kolom urutan string tanpa masalah collation |
| ORM | Prisma | Skema bertipe dan migrasi terkelola |
| Autentikasi | Auth.js | Login Google/GitHub, registrasi email/password dengan aktivasi via email melalui SMTP (Nodemailer), dan adapter Prisma |
| Validasi | Zod | Satu skema untuk validasi input di klien dan server |
| Drag-and-drop | dnd-kit | Aksesibel dan fleksibel untuk board kanban |
| State klien | TanStack Query | Mendukung optimistic update dan rollback |
| Real-time | Pusher atau Ably | Cocok dengan deploy serverless |
| Deploy | Ditunda (rencana: Vercel) | Dikerjakan setelah kode ada di GitHub; lihat bagian 12 |

**Keputusan penting**

- Rendering: halaman publik (landing) statis; halaman board dirender dinamis karena bergantung pada sesi pengguna.
- Mutasi data lewat Server Actions, dengan pengecekan peran di setiap action.
- Urutan list dan kartu memakai fractional index sehingga memindahkan satu kartu hanya mengubah satu baris.

## 8. Roadmap pengerjaan

Lima tahap, masing-masing menghasilkan sesuatu yang bisa dijalankan dan diuji secara lokal sebelum lanjut. Deployment sengaja dipisahkan ke bagian 12 dan dikerjakan setelah kode terunggah ke GitHub. Estimasi waktu belum ditetapkan karena bergantung pada jam kerja per minggu.

| Tahap | Cakupan | Kebutuhan terkait | Selesai jika |
| --- | --- | --- | --- |
| 1. Fondasi | Setup project, database, login, registrasi + aktivasi email, CRUD board/list/kartu, drag-and-drop | F1, F1a, F3 sampai F6 | Kartu dapat dipindah dan urutan bertahan setelah muat ulang |
| 2. Kolaborasi | Workspace, undangan, peran, penugasan | F2, F7 sampai F9 | Member tidak bisa menghapus board; Admin bisa |
| 3. Detail kartu | Label, tenggat, checklist, komentar, activity log | F10 sampai F12 | Semua perubahan tercatat di log |
| 4. Polesan | Optimistic UI, real-time, pencarian, dark mode, responsif | F13 sampai F16 | Dua browser melihat perubahan yang sama tanpa muat ulang |
| 5. Nilai tambah | Notifikasi email, tes Playwright, dokumentasi | F17 | README lengkap, tangkapan layar, seed data demo, dan repo siap di GitHub |

## 9. Metrik, risiko, dan pertanyaan terbuka

Karena ini proyek portofolio, metrik keberhasilan berfokus pada kualitas hasil, bukan jumlah pengguna.

**Metrik keberhasilan**

- Repo di GitHub dapat di-clone dan dijalankan lokal mengikuti README, dengan seed data demo.
- Alur inti (login, buat kartu, pindahkan kartu) lolos tes Playwright.
- Skor Lighthouse performance di atas 90.
- README memuat fitur, tech stack, tangkapan layar, dan diagram ERD.

**Risiko**

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Ruang lingkup terlalu besar | Proyek tidak selesai | Kerjakan per tahap; tahap 1 sudah layak didemokan |
| Drag-and-drop dan urutan sulit dibuat benar | Urutan kartu rusak | Pakai fractional index dan uji kasus pindah ke list kosong |
| Batas free tier (database, real-time) | Demo berhenti | Pantau pemakaian dan siapkan data demo ringan |
| Celah izin antar workspace | Data bocor antar pengguna | Cek keanggotaan di setiap Server Action |

**Pertanyaan terbuka**

- [ ] Provider login yang dipakai: Google, GitHub, atau keduanya?
- [ ] Layanan real-time: Pusher atau Ably?
- [ ] Apakah akun demo bersama dibuat ulang otomatis secara berkala?

## 10. Instruksi teknis untuk vibe coding

Bagian ini disalin ke file `AGENTS.md` (atau `CLAUDE.md`) di root repo supaya agen AI membaca aturan yang sama di setiap sesi. Tanpa aturan tertulis, hasil AI cenderung berubah gaya dan struktur dari prompt ke prompt.

**Aturan kerja**

- Kerjakan satu kebutuhan (ID F1 sampai F17) per sesi atau per prompt, bukan beberapa sekaligus.
- Sebelum menulis kode, AI menyebutkan file yang akan diubah dan rencana singkatnya.
- Setelah selesai, AI menjalankan `npm run lint`, `npm run typecheck`, dan `npm run build`, lalu memperbaiki error sebelum melapor.
- Commit kecil dan sering, satu commit per kebutuhan, dengan pesan format Conventional Commits (contoh: `feat(card): add drag and drop`).
- Jangan menambah dependensi baru tanpa persetujuan; sebutkan alasannya lebih dulu.
- Jangan mengubah `schema.prisma` tanpa membuat migrasi dan menjelaskan dampaknya.

**Konvensi kode**

- TypeScript strict, tanpa `any`; tipe diturunkan dari Prisma dan Zod.
- Komponen secara default adalah Server Component; tambahkan `"use client"` hanya untuk interaksi (drag-and-drop, form dinamis).
- Semua mutasi lewat Server Actions di `src/actions/`, dan setiap action wajib: (1) validasi input dengan Zod, (2) ambil sesi, (3) cek keanggotaan dan peran di workspace, (4) baru menulis ke database.
- Akses database hanya lewat satu instance Prisma di `src/lib/db.ts` (singleton) agar koneksi tidak membengkak di serverless.
- Urutan list dan kartu memakai library `fractional-indexing`; jangan menulis ulang urutan seluruh list saat memindahkan satu kartu.
- Variabel rahasia hanya di `.env`; sediakan `.env.example` tanpa nilai asli.

**Struktur folder**

```text
src/
  app/
    (auth)/login/
    (app)/[workspaceSlug]/
      boards/[boardId]/
    api/auth/[...nextauth]/
  actions/        # Server Actions per entitas (board, list, card, ...)
  components/
    ui/           # komponen shadcn/ui
    board/        # Board, List, Card, dialog detail
  lib/
    db.ts         # Prisma singleton
    auth.ts       # konfigurasi Auth.js
    permissions.ts# fungsi cek peran (requireRole)
    validations/  # skema Zod
prisma/
  schema.prisma
  seed.ts         # data demo realistis
docs/
  PRD.md
  ERD.md
```

**Definisi selesai (per kebutuhan)**

- Fitur berjalan di browser pada layar desktop dan HP.
- Ada state loading, kosong, dan error, bukan hanya kondisi sukses.
- Lint, typecheck, dan build lolos tanpa peringatan baru.
- Pengecekan izin sudah diuji secara manual: akun Member tidak dapat melakukan aksi Admin.
- Perubahan sudah di-commit dan README diperbarui jika ada fitur atau variabel lingkungan baru.

## 11. Urutan prompt per tahap

Urutan ini mengikuti roadmap di bagian 8. Setiap prompt kecil dan bisa diuji sendiri, sehingga kalau hasilnya salah, kamu tahu persis di langkah mana.

| No | Tahap | Prompt (ringkasan) | Cek hasilnya |
| --- | --- | --- | --- |
| 1 | 1 | Baca `docs/PRD.md` dan `AGENTS.md`, lalu inisialisasi Next.js + TypeScript + Tailwind + shadcn/ui sesuai struktur folder | `npm run dev` jalan, halaman awal tampil |
| 2 | 1 | Buat `schema.prisma` sesuai ERD, migrasi ke Neon, dan seed data demo | `prisma studio` menampilkan data |
| 3 | 1 | Pasang Auth.js dengan login Google/GitHub, registrasi email/password + aktivasi email, dan lindungi route `(app)` | Belum login diarahkan ke `/login`; registrasi baru bisa login setelah aktivasi |
| 4 | 1 | Buat CRUD board dengan Server Actions + Zod | Board bisa dibuat, diganti nama, dihapus |
| 5 | 1 | Buat CRUD list dan kartu di halaman board | Data bertahan setelah muat ulang |
| 6 | 1 | Tambahkan drag-and-drop dnd-kit dengan fractional index | Pindah ke list kosong dan urutan tetap benar |
| 7 | 2 | Buat workspace, keanggotaan, dan fungsi `requireRole` | Member ditolak menghapus board |
| 8 | 2 | Tambahkan undangan anggota dan penugasan kartu | Anggota baru muncul di pilihan assignee |
| 9 | 3 | Buat modal detail kartu: label, tenggat, checklist, komentar | Semua field tersimpan |
| 10 | 3 | Catat activity log di setiap mutasi dan tampilkan di board | Setiap aksi muncul dengan nama pelaku |
| 11 | 4 | Tambahkan optimistic update dengan rollback saat gagal | Matikan jaringan: kartu kembali ke posisi awal |
| 12 | 4 | Integrasikan real-time (Pusher/Ably) | Dua browser sinkron tanpa muat ulang |
| 13 | 4 | Polesan: pencarian, dark mode, responsif, skeleton loading | Lighthouse di atas 90 |
| 14 | 5 | Tulis tes Playwright untuk alur login sampai pindah kartu | Tes lolos di CI |
| 15 | 5 | Susun README, tangkapan layar, dan seed data demo, lalu push ke GitHub | Repo bisa di-clone dan dijalankan lokal mengikuti README |

**Template prompt**

```text
Konteks: baca docs/PRD.md dan AGENTS.md.
Tugas: kerjakan kebutuhan F6 (drag-and-drop kartu).
Batasan: jangan tambah dependensi selain yang ada di PRD; ikuti struktur folder.
Sebelum coding: sebutkan file yang akan diubah dan rencanamu.
Selesai jika: lint, typecheck, build lolos; jelaskan cara mengujinya manual.
```

**Tips agar hasil vibe coding tetap rapi**

- Jika AI mulai mengubah banyak file yang tidak terkait, hentikan dan minta ia kembali ke satu kebutuhan.
- Saat ada error, tempel pesan error lengkap beserta file terkait, bukan hanya "tidak jalan".
- Baca setiap diff sebelum commit, terutama kode izin dan akses database. Bagian ini yang paling berisiko jika dibiarkan tanpa ditinjau.
- Setelah tiap tahap selesai, minta AI meninjau kodenya sendiri untuk celah keamanan dan N+1 query sebelum lanjut.

## 12. Deployment (tahap terpisah)

Deployment tidak termasuk tahap 1 sampai 5. Rencananya kode diunggah ke GitHub lebih dulu, dan bagian ini dikerjakan belakangan sebagai proyek kecil tersendiri. Dengan begitu pengembangan fitur tidak terhambat urusan hosting, OAuth produksi, atau batas free tier.

**A. Persiapan repo GitHub (dikerjakan sekarang, bersama tahap 5)**

- `.gitignore` memuat `.env`, `.env.local`, `node_modules`, dan `.next`.
- `.env.example` berisi semua nama variabel tanpa nilai asli.
- Tidak ada rahasia (kunci OAuth, `DATABASE_URL`, `AUTH_SECRET`) di dalam commit; jika pernah ter-commit, ganti kuncinya, bukan hanya menghapus file.
- README memuat: deskripsi, fitur, tech stack, tangkapan layar, diagram ERD, dan cara menjalankan lokal (clone, `npm install`, salin `.env.example`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run dev`).
- Folder `docs/` berisi `PRD.md` dan `ERD.md`.
- Lisensi (misalnya MIT) bila repo bersifat publik.

**B. Prasyarat sebelum deploy**

- Tahap 1 sampai 5 selesai dan `npm run build` lolos di lokal.
- Database produksi terpisah dari database pengembangan (satu project atau branch Neon sendiri).
- Aplikasi OAuth (Google/GitHub) untuk produksi dengan callback URL domain deploy.
- Kredensial SMTP pengirim email aktivasi (Gmail App Password untuk demo lokal; penyedia transaksional dengan domain terverifikasi untuk produksi).
- Akun layanan real-time (Pusher/Ably) jika F14 dipakai.

**C. Variabel lingkungan**

Nama pasti variabel Auth.js bergantung pada versi yang dipakai, jadi cocokkan dengan dokumentasinya.

| Variabel | Fungsi |
| --- | --- |
| `DATABASE_URL` | Koneksi PostgreSQL produksi (gunakan connection pooling) |
| `AUTH_SECRET` | Kunci penandatangan sesi, dibuat acak dan berbeda dari lokal |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Kredensial OAuth Google produksi |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | Kredensial OAuth GitHub produksi |
| `SMTP_HOST` | Host SMTP pengirim email aktivasi (mis. `smtp.gmail.com`) |
| `SMTP_PORT` | Port SMTP (465 untuk SSL, 587 untuk STARTTLS) |
| `SMTP_SECURE` | `true` untuk koneksi SSL langsung |
| `SMTP_USER` | Alamat email akun SMTP |
| `SMTP_PASS` | App Password atau password SMTP, bukan password akun biasa |
| `EMAIL_FROM` | Alamat pengirim email aktivasi |
| Kunci Pusher/Ably | Real-time; kunci publik dan rahasia dipisahkan |

Gmail memerlukan 2-Step Verification dan App Password 16 karakter; password akun biasa tidak bisa dipakai. Gmail hanya cocok untuk demo lokal karena ada batas pengiriman harian dan deliverability lebih rendah. Untuk produksi, gunakan penyedia email transaksional atau domain pengirim terverifikasi.

**D. Langkah deployment**

| No | Langkah | Cek hasilnya |
| --- | --- | --- |
| D1 | Buat database produksi dan jalankan `npx prisma migrate deploy` | Tabel terbentuk di database produksi |
| D2 | Pastikan Prisma Client ter-generate saat build (skrip `postinstall` atau `prisma generate` di build) | Build di server tidak error soal Prisma Client |
| D3 | Hubungkan repo GitHub ke Vercel dan isi variabel lingkungan | Build pertama berhasil |
| D4 | Daftarkan callback URL produksi di Google/GitHub OAuth | Login berhasil di domain produksi |
| D5 | Isi kredensial SMTP dan `EMAIL_FROM`, lalu uji kirim email aktivasi | Email aktivasi diterima, link membuka halaman aktivasi, dan akun bisa login |
| D6 | Jalankan seed untuk akun dan data demo | Akun demo bisa masuk dan melihat board contoh |
| D7 | Uji alur inti di produksi: login, buat kartu, pindahkan kartu, dua browser sinkron | Semua alur lolos tanpa error di konsol |
| D8 | Tambahkan link demo dan akun demo ke README | Recruiter bisa mencoba tanpa mendaftar |

**E. Kriteria selesai**

- URL demo dapat dibuka publik dan login berfungsi.
- Registrasi email/password, kirim email aktivasi, halaman aktivasi, dan login setelah aktivasi berfungsi di produksi.
- Skor Lighthouse performance di atas 90 pada URL produksi.
- Tidak ada rahasia di repositori maupun log build.
- Akun demo punya data realistis dan dapat di-reset.

**F. Template prompt deployment**

```text
Konteks: baca docs/PRD.md bagian 12 dan AGENTS.md.
Tugas: kerjakan langkah D3 (hubungkan repo ke Vercel dan variabel lingkungan).
Batasan: jangan ubah kode fitur; hanya konfigurasi deployment.
Selesai jika: build berhasil dan jelaskan variabel apa saja yang harus saya isi manual.
```

**G. Risiko deployment**

- Koneksi database habis di serverless: pakai connection pooling dan singleton Prisma.
- Callback OAuth salah: login gagal di produksi; periksa domain dan protokol (`https`).
- Real-time tidak jalan di serverless: pakai layanan eksternal (Pusher/Ably), bukan WebSocket di server Next.js.
