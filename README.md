# LaporWarga

Platform pelaporan masalah fasilitas umum untuk warga, dengan alur penanganan yang bisa dipantau terbuka oleh publik. Dibuat untuk **TECHCOMFEST 2027**.

**Live Demo:** https://laporwarga-one.vercel.app

> Prototipe · Data Simulasi. Seluruh laporan, instansi, dan akun di demo adalah data contoh.

## Akun Demo

Semua akun memakai password yang sama (dari `prisma/seed.ts`).

| Peran | Email | Password |
|-------|-------|----------|
| Warga | `warga@laporwarga.demo` | `Demo1234!` |
| Admin | `admin@laporwarga.demo` | `Demo1234!` |
| Petugas (Dinas Pekerjaan Umum) | `petugas.pu@laporwarga.demo` | `Demo1234!` |

Akun petugas instansi lain juga tersedia: `petugas.lh@laporwarga.demo`, `petugas.hub@laporwarga.demo`, `petugas.pkp@laporwarga.demo`.

## Masalah yang Diselesaikan

Laporan warga tentang jalan rusak, drainase tersumbat, sampah, atau lampu jalan mati sering tersebar di banyak kanal, tidak jelas statusnya, dan tidak punya tenggat. LaporWarga menyatukan pelaporan dalam satu alur: warga melapor, admin memverifikasi dan meneruskan ke instansi, petugas menangani dengan bukti foto, dan publik dapat memantau kinerja penanganan secara agregat.

## Fitur Unggulan

- **Deteksi laporan serupa (Haversine, radius 50 m).** Saat melapor, warga melihat laporan aktif di sekitar titik yang sama dan dapat memberi dukungan alih-alih membuat laporan ganda.
- **Penghapusan EXIF via Sharp.** Setiap foto divalidasi (JPG/PNG/WebP, maks 5 MB), di-resize, dibuang metadata lokasinya, dan dikonversi ke WebP di server sebelum disimpan ke Supabase Storage.
- **Anonimitas & sanitasi PII.** Warga dapat melapor secara anonim. API dan halaman publik tidak pernah mengirim email, ID pengguna, atau koordinat presisi (dibulatkan 3 desimal). Linimasa publik hanya menampilkan peran dan instansi, bukan nama staf.
- **State machine dengan SLA otomatis.** Status hanya bisa maju: `Diterima → Diverifikasi/Ditolak → Diproses → Selesai`. Tenggat SLA dihitung dari prioritas (Tinggi 3 hari, Sedang 7 hari, Rendah 14 hari). Setiap transisi tercatat di log status yang append-only.
- **Dashboard transparansi.** Statistik publik per status, per kategori, peta sebaran, serta kepatuhan SLA tiap instansi.
- **Pelacakan tiket.** Siapa pun dapat melacak perkembangan laporan dengan nomor tiket.

## Arsitektur Teknologi

| Lapisan | Teknologi |
|---------|-----------|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| UI | Tailwind CSS, lucide-react, Leaflet (react-leaflet) |
| Data | Prisma ORM, PostgreSQL (Supabase) |
| Media | Supabase Storage, Sharp |
| Auth | JWT di cookie HTTP-only (`jose`), `bcryptjs`, RBAC 3 peran (warga, admin, petugas), rate-limit login |
| Validasi | Zod |
| Tes | Vitest |
| Deploy | Vercel |

Logika bisnis ada di `src/services/` (status machine, pembuatan laporan, deteksi duplikat, data publik). Route handler di `src/app/api/` hanya memeriksa sesi dan peran lalu memanggil service.

## Instalasi Lokal

Prasyarat: Node.js 22+, proyek Supabase (database PostgreSQL + bucket Storage publik `laporwarga-media`).

```bash
npm install
```

Buat file `.env` berisi:

```
DATABASE_URL=        # connection string pooler Supabase
DIRECT_URL=          # connection string langsung (untuk prisma db push)
SESSION_SECRET=      # string acak minimal 32 karakter
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Lalu siapkan database dan jalankan:

```bash
npx prisma db push
npx prisma db seed
npm run dev
```

Buka http://localhost:3000.

Perintah lain: `npm test` (unit test), `npm run typecheck`, `npm run build`.
