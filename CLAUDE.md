# LaporWarga — Panduan Utama Proyek

Monorepo Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma + Supabase (PostgreSQL & Storage) + Vercel untuk TECHCOMFEST 2027.
Referensi lengkap ada di folder `docs/` — BACA HANYA bagian yang diminta pada prompt agar hemat token.

## Stack & Arsitektur
- **Auth:** JWT HTTP-only cookie (`jose` + `bcryptjs`), RBAC 3 peran (`warga`, `petugas`, `admin`), rate-limit login 5x/menit/IP. Petugas wajib terikat `instansiId`.
- **Media:** Validasi JPG/PNG/WebP maks 5MB, resize maks 1600px + buang EXIF via `sharp` di server, simpan ke Supabase Storage bucket `laporwarga-media`.
- **Peta & Grafik:** `react-leaflet` (wajib `dynamic(..., { ssr: false })`) + Recharts.
- **Error 403:** Gunakan halaman biasa `/akses-ditolak` (hindari `forbidden.tsx` eksperimental agar build Vercel stabil).

## Standar UI (Anti-AI-Slop & Calm Civic Tech)
- **Token Warna:** Primary `#0B4F8A` (hover `#083F70`), Accent `#14A3C7` (teks/link aksen pakai `#087C9A`), Bg `#F5F8FC`, Surface `#FFFFFF`, Subtle `#F8FAFC`, Border `#DCE5EF`, Text `#0F1B2D`, Muted `#51627A`.
- **Tipografi:** `Plus Jakarta Sans` (heading 600/700) & `Inter` (body 400/500) via `next/font/google`. Wajib `tabular-nums` untuk nomor tiket, tanggal, dan angka statistik.
- **Larangan Visual:** DILARANG memakai gradient ungu/neon, efek glassmorphism, bayangan tebal, emoji sebagai ikon UI, ilustrasi dekoratif besar, dark mode, atau template admin generik. Gunakan hanya ikon `lucide-react` (`strokeWidth={1.75}`).
- **Responsif & Bahasa:** Mobile-first mulai lebar `360px` tanpa horizontal scroll. Target sentuh min `44x44px`. Bahasa Indonesia lugas sesuai istilah resmi (`Diterima`, `Diverifikasi`, `Diproses`, `Selesai`, `Ditolak`).
- **Penanda Simulasi:** Beranda & Dashboard Publik wajib menampilkan banner/label halus "Prototipe · Data Simulasi".

## Aturan Bisnis & Privasi (Ketat)
- **Status Machine (`src/services/status.service.ts`):** `diterima -> diverifikasi | ditolak`, `diverifikasi -> diproses`, `diproses -> selesai`. Dilarang mundur/melompat. Semua transisi wajib dalam `prisma.$transaction()` dan menulis 1 baris `status_log` (*append-only*, tidak ada fungsi update/delete).
- **Syarat Transisi:** `ditolak` wajib alasan; `diverifikasi` wajib `instansiId` + `prioritas` (hitung `slaTenggat`: Tinggi 3h, Sedang 7h, Rendah 14h); `diproses` wajib catatan; `selesai` wajib catatan + min 1 foto bukti.
- **Privasi Publik (`serializePublicLaporan`):** DILARANG mengirim `email`, `userId`, `passwordHash`, atau koordinat presisi ke halaman/API publik (bulatkan lat/lng ke 3 desimal). Jika `isAnonim = true`, tampilkan `"Warga Anonim"`. Linimasa publik hanya tampilkan peran + instansi (bukan nama pribadi staf). Petugas tidak boleh melihat identitas asli pelapor.
- **Out of Scope (JANGAN DIBUAT):** CRUD master data (kategori/instansi/akun petugas via UI), chat/komentar, WebSocket/notifikasi real-time, ekspor CSV, AI/ML, verifikasi NIK/KTP, dark mode, filter dashboard tingkat lanjut.

## Cara Kerja
- Kerjakan HANYA ruang lingkup fase yang diminta.
- Jalankan `npx tsc --noEmit` setelah selesai menulis kode untuk memastikan nol error TypeScript.
- Akhiri jawaban dengan daftar ringkas file yang dibuat/diubah.