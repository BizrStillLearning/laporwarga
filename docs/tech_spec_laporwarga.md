# Technical Specification — LaporWarga

**Dokumen:** Technical Specification (Arsitektur, Database, API, Keamanan, & Deployment)  
**Produk:** LaporWarga — *Lapor, Pantau, Tuntas.*  
**Kompetisi:** TECHCOMFEST 2027 · Web Application Competition  
**Sub-tema:** Smart Governance & Public Service · SDG 16  
**Versi:** 2.0 — Final MVP (Next.js + TypeScript + Prisma + Supabase)  
**Tanggal:** 13 Desember 2026  
**Status:** Acuan teknis resmi implementasi kode dan *deployment* MVP.

---

## 0. Tujuan Dokumen

Dokumen ini menetapkan rancangan teknis **LaporWarga** sebagai panduan implementasi bagi tim pengembang. Seluruh keputusan arsitektur, skema database, rute aplikasi, logika bisnis, dan keamanan di dalam dokumen ini diturunkan langsung dari **PRD LaporWarga v1.2** dan **Design System LaporWarga v1.0**.

### Prinsip teknis pengembangan

1. **Full-stack monorepo dalam satu bahasa (TypeScript).** Next.js App Router menyatukan *frontend* React dan *backend* Route Handlers dalam satu repositori GitHub sehingga mematuhi ketentuan *monorepo* rulebook, bebas masalah CORS, dan cepat di-*deploy*.
2. **Aturan bisnis terpusat.** Seluruh transisi status, perhitungan SLA, dan validasi bukti penyelesaian dikunci di lapisan *Service* (`src/services/status.service.ts`), bukan tersebar di *route handler*.
3. **Privasi bawaan (*privacy by design*).** Data publik wajib melewati *serializer* khusus (`serializePublicLaporan`) yang menyaring data pribadi, membulatkan koordinat, dan membuang metadata EXIF foto dengan `sharp` sebelum diunggah ke Supabase Storage.
4. **Tanpa *template* jadi.** Seluruh komponen UI dibangun mandiri dengan Tailwind CSS mengacu pada `Design-System.md`, bukan menyalin *template* admin atau *website builder*.

---

## 1. Arsitektur Sistem & Tech Stack

### 1.1 Gambaran arsitektur

LaporWarga berjalan sebagai aplikasi monolit *full-stack* di atas Next.js App Router. Permintaan masuk melalui **Next.js Middleware & Auth Guard** (sesi HTTP-only cookie, RBAC, pembatas laju) $\rightarrow$ **Route Handlers / Server Components** (validasi skema Zod) $\rightarrow$ **Service Layer** (logika bisnis & transaksi Prisma) $\rightarrow$ **Prisma ORM & Serializer** (akses PostgreSQL Supabase & penyaringan data publik).

```mermaid
flowchart TB
    subgraph Aktor
        W["Warga<br/>(Lapor, Lacak, Dukung)"]
        PA["Petugas & Admin<br/>(Verifikasi, Tugaskan, Selesai)"]
        P["Publik (Tanpa Login)<br/>(Peta, Statistik, Lacak Tiket)"]
    end

    subgraph App["Aplikasi LaporWarga (Next.js App Router + TypeScript — Monorepo)"]
        MW["Middleware & Auth Guard<br/>(HTTP-only Session, RBAC, Rate Limit)"]
        CTRL["Pages & API Route Handlers<br/>(Validasi Zod & Respon Server/JSON)"]
        SVC["Service Layer<br/>(ReportService, StatusService, DuplicateService)"]
        ORM["Prisma ORM & Serializer<br/>(Relasional, Append-Only Log, PublicSerializer)"]
        MW --> CTRL --> SVC --> ORM
    end

    subgraph Cloud["Layanan Cloud & Peta"]
        DB[("Supabase PostgreSQL<br/>(Database Utama)")]
        FS[("Supabase Storage<br/>(Bucket Foto Publik)")]
        MAP["Peta<br/>Leaflet + OpenStreetMap"]
    end

    W --> MW
    PA --> MW
    P --> MW
    ORM --> DB
    SVC --> FS
    App --> MAP
```

### 1.2 Stack teknologi

| Komponen | Pilihan | Alasan pemilihan |
|---|---|---|
| **Framework Full-Stack** | Next.js 15 (App Router) + TypeScript | Satu bahasa (*end-to-end type safety*), otomatis *monorepo*, dan *deploy* instan ke Vercel. |
| **Styling** | Tailwind CSS | Memudahkan implementasi token warna, tipografi, dan *grid* dari `Design-System.md` secara orisinal. |
| **Database & Storage** | Supabase (PostgreSQL + Storage) | Database relasional terkelola dan penyimpanan objek persisten agar foto tidak hilang di lingkungan *serverless*. |
| **ORM & Validasi** | Prisma ORM + Zod | Skema database terstruktur, transaksi ACID, dan validasi input sisi server yang ketat. |
| **Autentikasi** | Sesi JWT dalam HTTP-only Cookie (`jose` + `bcryptjs`) | Ringan, stabil, dan mudah dikustomisasi untuk RBAC 3 peran (`warga`, `petugas`, `admin`) serta `instansiId`. |
| **Pemrosesan Foto** | `sharp` (server) + kompresi klien | Memperkecil ukuran unggahan (lebar maks. 1600 px) sekaligus membuang metadata EXIF di server sebelum masuk Supabase Storage. |
| **Peta & Grafik** | Leaflet (`react-leaflet`, `ssr: false`) + Recharts | Peta gratis tanpa *API key* berbayar dan grafik responsif untuk Dashboard Publik. |
| **Hosting** | Vercel (HTTPS otomatis) | Aktif 24 jam tanpa *cold start* panjang, terintegrasi langsung dengan GitHub. |
| **Pengujian** | Vitest | Menguji `StatusService`, generator tiket, Haversine, dan *serializer* privasi publik. |

---

## 2. Struktur Monorepo

Seluruh kode *frontend*, *backend*, skema Prisma, dokumentasi, dan pengujian berada dalam satu repositori GitHub.

```text
laporwarga/
├── CLAUDE.md                          # Panduan ringkas proyek untuk AI coding assistant
├── docs/
│   ├── PRD_LaporWarga_Final.md
│   ├── Design-System.md
│   ├── Tech-Spec.md
│   └── Execution-Plan.md
├── prisma/
│   ├── schema.prisma                  # Skema 7 tabel + relasi + indeks
│   └── seed.ts                        # DemoSeeder: master data, 3 akun demo, 40-60 laporan simulasi
├── src/
│   ├── app/
│   │   ├── (public)/                  # Beranda (/), Lacak (/lacak), Detail (/laporan/[tiket]), Dashboard (/dashboard)
│   │   ├── (auth)/                    # Masuk (/masuk), Daftar (/daftar)
│   │   ├── (warga)/                   # Lapor (/lapor), Konfirmasi (/laporan/[tiket]/konfirmasi), Laporan Saya (/laporan-saya)
│   │   ├── (admin)/admin/             # Antrean (/admin/antrean), Detail Verifikasi (/admin/laporan/[id])
│   │   ├── (petugas)/petugas/         # Daftar Tugas (/petugas/tugas), Detail Tugas (/petugas/tugas/[id])
│   │   ├── api/
│   │   │   ├── auth/                  # register, login, logout, me
│   │   │   ├── publik/                # peta, statistik, laporan/[tiket]
│   │   │   ├── laporan/               # create, serupa, [id]/dukung
│   │   │   ├── admin/laporan/[id]/    # verifikasi, tolak
│   │   │   └── petugas/laporan/[id]/  # proses, selesai
│   │   ├── forbidden.tsx              # Halaman 403
│   │   ├── not-found.tsx              # Halaman 404
│   │   └── error.tsx                  # Halaman 500
│   ├── components/
│   │   ├── ui/                        # Button, StatusBadge, PriorityBadge, Card, FormField, Toast, EmptyState, Skeleton, ConfirmDialog
│   │   ├── layout/                    # PublicHeader, OperationalSidebar
│   │   └── features/                  # MapPicker, PublicMap, PhotoUploader, ReportTimeline, DashboardCharts
│   ├── lib/
│   │   ├── prisma.ts                  # Singleton PrismaClient
│   │   ├── supabase.ts                # Client Supabase Storage (server-side service role)
│   │   ├── auth.ts                    # Sign/verify HTTP-only cookie, requireRole()
│   │   ├── rate-limit.ts              # Pembatas laju login (5x/menit/IP)
│   │   ├── image.ts                   # Validasi MIME, resize & strip EXIF via sharp
│   │   └── serializers/
│   │       └── public-laporan.ts      # Penyaring ketat data publik & anonimitas
│   └── services/
│       ├── report.service.ts          # Buat laporan, tiket unik, batas 10/hari, upload foto
│       ├── status.service.ts          # State machine status, SLA, append-only log
│       └── duplicate.service.ts       # Pencarian Haversine radius 50m (30 hari terakhir)
├── tests/
│   └── status.service.test.ts
├── next.config.ts
├── tailwind.config.ts
└── README.md
```

---

## 3. Desain Database (PostgreSQL — Supabase)

### 3.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ laporan : "melapor"
    users ||--o{ status_log : "mengubah"
    users ||--o{ dukungan : "mendukung"
    instansi ||--o{ users : "memiliki_petugas"
    instansi ||--o{ kategori : "default_penangan"
    instansi ||--o{ laporan : "ditugaskan"
    kategori ||--o{ laporan : "mengelompokkan"
    laporan ||--o{ laporan_media : "memiliki_foto"
    laporan ||--o{ status_log : "memiliki_riwayat"
    laporan ||--o{ dukungan : "didukung"

    users {
        int id PK
        string nama
        string email UK
        string password_hash
        enum peran "warga, petugas, admin"
        int instansi_id FK "nullable, wajib utk petugas"
        timestamp created_at
    }

    instansi {
        int id PK
        string nama
        string wilayah
    }

    kategori {
        int id PK
        string nama
        int instansi_id FK "instansi default"
    }

    laporan {
        int id PK
        string tiket UK
        int user_id FK
        int kategori_id FK
        int instansi_id FK "nullable saat baru"
        string judul
        text deskripsi
        decimal lat
        decimal lng
        string alamat "nullable"
        enum status "diterima, diverifikasi, diproses, selesai, ditolak"
        enum prioritas "rendah, sedang, tinggi (nullable)"
        boolean is_anonim
        timestamp verified_at "nullable"
        timestamp sla_tenggat "nullable"
        timestamp selesai_at "nullable"
        timestamp created_at
    }

    laporan_media {
        int id PK
        int laporan_id FK
        string url
        enum jenis "awal, bukti"
        timestamp created_at
    }

    status_log {
        int id PK
        int laporan_id FK
        int user_id FK
        string status_dari "nullable saat baru"
        string status_ke
        text catatan "nullable"
        timestamp created_at
    }

    dukungan {
        int id PK
        int laporan_id FK
        int user_id FK
        timestamp created_at
    }
```

### 3.2 Spesifikasi tabel dan indeks

| Tabel | Kolom kunci & tipe | Indeks & aturan integritas |
|---|---|---|
| `users` | `id`, `nama` (60), `email` (unique), `password_hash`, `peran` (`warga`, `petugas`, `admin`), `instansi_id` (nullable FK) | `email` unik. Akun `petugas` wajib memiliki `instansi_id`. |
| `instansi` | `id`, `nama`, `wilayah` | Diisi via `prisma/seed.ts` (4 instansi generik, tanpa nama instansi asli). |
| `kategori` | `id`, `nama`, `instansi_id` (FK) | `instansi_id` menentukan instansi *default* saat Admin memverifikasi. |
| `laporan` | `id`, `tiket` (unique), `user_id`, `kategori_id`, `instansi_id` (nullable), `judul` (100), `deskripsi`, `lat` (Decimal 10,7), `lng` (Decimal 10,7), `alamat` (200, nullable), `status`, `prioritas` (nullable), `is_anonim`, `verified_at`, `sla_tenggat`, `selesai_at` | Index pada `tiket` (unique), `status`, `kategori_id`, `sla_tenggat`, dan komposit `(lat, lng)`. |
| `laporan_media` | `id`, `laporan_id` (FK), `url` (URL publik Supabase Storage), `jenis` (`awal`, `bukti`) | Minimal 1 foto `awal` saat buat laporan; minimal 1 foto `bukti` saat status menjadi `selesai`. |
| `status_log` | `id`, `laporan_id` (FK), `user_id` (FK), `status_dari` (nullable), `status_ke`, `catatan` (nullable), `created_at` | *Append-only*: tanpa kolom `updated_at`, tidak ada endpoint/fungsi untuk `update` atau `delete`. |
| `dukungan` | `id`, `laporan_id` (FK), `user_id` (FK), `created_at` | Unique composite index `(laporan_id, user_id)` untuk mencegah dukungan ganda. |

---

## 4. Desain API & Rute Aplikasi

### 4.1 Daftar rute halaman & API

| Metode & Rute | Peran | Fungsi |
|---|---|---|
| `GET /` | Publik | Beranda: ringkasan statistik, CTA Lapor, kolom Lacak, laporan selesai terbaru, label Data Simulasi. |
| `GET /lacak` | Publik | Halaman pencarian tiket tanpa login. |
| `GET /laporan/[tiket]` | Publik | Detail laporan publik, linimasa status, dan perbandingan foto *before–after*. |
| `GET /dashboard` | Publik | Dashboard Publik: peta sebaran, statistik, grafik kategori, peringkat kinerja instansi, label Data Simulasi. |
| `GET /api/publik/peta` | Publik | JSON titik laporan (tiket, kategori, status, koordinat dibulatkan 3 desimal). |
| `GET /api/publik/statistik` | Publik | JSON agregat jumlah per status/kategori, rata-rata waktu penanganan, kinerja instansi. |
| `POST /api/auth/register`, `login`, `logout` | Tamu / Semua | Registrasi Warga, login (dibatasi 5x/menit/IP), dan logout (hapus cookie). |
| `GET /lapor` | Warga | Wizard buat laporan 3 langkah. |
| `GET /api/laporan/serupa` | Warga | JSON maks. 5 laporan aktif serupa (kategori sama, radius 50m, 30 hari terakhir). |
| `POST /api/laporan` | Warga | Simpan laporan baru (maks. 10/hari/akun), kembalikan nomor tiket. |
| `GET /laporan/[tiket]/konfirmasi` | Warga | Halaman konfirmasi nomor tiket besar + tombol salin. |
| `POST /api/laporan/[id]/dukung` | Warga | Tambah dukungan pada laporan milik pengguna lain (1x per laporan). |
| `GET /laporan-saya` | Warga | Daftar laporan milik Warga yang sedang login. |
| `GET /admin/antrean` | Admin | Antrean laporan `diterima` (urut terlama / dukungan terbanyak) & indikator SLA. |
| `GET /admin/laporan/[id]` | Admin | Detail lengkap laporan (termasuk identitas asli pelapor untuk moderasi). |
| `POST /api/admin/laporan/[id]/verifikasi` | Admin | Verifikasi laporan, set `instansi_id` & `prioritas`, hitung `sla_tenggat`. |
| `POST /api/admin/laporan/[id]/tolak` | Admin | Tolak laporan dengan alasan wajib. |
| `GET /petugas/tugas` | Petugas | Daftar tugas khusus instansi Petugas, urut prioritas & tenggat SLA. |
| `GET /petugas/tugas/[id]` | Petugas | Detail tugas (tanpa identitas asli pelapor). |
| `POST /api/petugas/laporan/[id]/proses` | Petugas | Ubah status `diverifikasi` $\rightarrow$ `diproses` + catatan wajib. |
| `POST /api/petugas/laporan/[id]/selesai` | Petugas | Ubah status `diproses` $\rightarrow$ `selesai` + catatan & minimal 1 foto bukti wajib. |

### 4.2 Aturan respons API publik (`serializePublicLaporan`)

Setiap data yang dikirim ke halaman atau API publik wajib melewati `serializePublicLaporan`:

* **Identitas pelapor:** Jika `is_anonim === true`, kirim `namaPelapor: "Warga Anonim"`. Jika `false`, kirim `namaPelapor: laporan.user.nama`.
* **Field terlarang:** `email`, `userId`, `passwordHash`, dan data akun lain **tidak pernah** disertakan.
* **Koordinat publik:** Bulatkan `lat` dan `lng` ke 3 angka di belakang koma (`Number(val.toFixed(3))`, akurasi $\pm 110$ meter) agar tidak mengungkap alamat rumah pribadi.
* **Linimasa publik:** Hanya menampilkan `peran` dan `namaInstansi` pelaku perubahan status, bukan nama pribadi staf.

---

## 5. Logika Bisnis Kunci

### 5.1 State machine & SLA (`StatusService`)

Seluruh perubahan status wajib melewati `ubahStatus()` di `src/services/status.service.ts` menggunakan `prisma.$transaction()`:

```ts
const TRANSISI: Record<StatusLaporan, StatusLaporan[]> = {
  diterima: ['diverifikasi', 'ditolak'],
  diverifikasi: ['diproses'],
  diproses: ['selesai'],
  selesai: [],
  ditolak: [],
};

const SLA_HARI: Record<Prioritas, number> = {
  tinggi: 3,
  sedang: 7,
  rendah: 14,
};
```

* Transisi di luar peta `TRANSISI` langsung ditolak dengan HTTP `422`.
* `ditolak` wajib menyertakan `catatan` (alasan penolakan).
* `diverifikasi` wajib menyertakan `instansiId` dan `prioritas`, lalu otomatis mengisi `verifiedAt = new Date()` dan `slaTenggat = addDays(now, SLA_HARI[prioritas])`.
* `diproses` wajib menyertakan `catatan` mulai penanganan.
* `selesai` wajib menyertakan `catatan` penyelesaian dan minimal 1 URL foto bukti (`jenis: 'bukti'`), lalu mengisi `selesaiAt = new Date()`.
* Setiap transisi sah selalu membuat 1 baris baru di `status_log` (*append-only*) di dalam transaksi database yang sama.

### 5.2 Pembuatan nomor tiket unik

* Format: `LW-YYYYMMDD-XXXX` (contoh: `LW-20261214-4821`).
* Dibuat di dalam transaksi pembuatan laporan dan dilindungi *unique constraint* di kolom `laporan.tiket`. Jika terjadi tabrakan, ulangi generasi hingga unik.

### 5.3 Deteksi laporan serupa (`DuplicateService`)

* Mencari laporan dengan `kategori_id` sama, `status` dalam `['diterima', 'diverifikasi', 'diproses']`, dibuat dalam 30 hari terakhir, dan jarak $\le 50$ meter menggunakan rumus **Haversine** (`prisma.$queryRaw`).
* Mengembalikan maksimal 5 laporan terdekat.

### 5.4 Pemrosesan foto & penghapusan EXIF (`src/lib/image.ts`)

1. **Validasi:** Terima hanya `image/jpeg`, `image/png`, `image/webp` dengan ukuran maks. `5 MB`.
2. **Kompresi & Hapus EXIF (Server):** Gunakan `sharp(buffer).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()`. Proses *re-encode* dengan `sharp` secara otomatis membuang seluruh metadata EXIF/GPS.
3. **Upload:** Simpan ke bucket Supabase Storage (`laporwarga-media`) dengan nama file acak (`crypto.randomUUID() + '.webp'`) dan simpan URL publiknya ke tabel `laporan_media`.

---

## 6. Keamanan & Privasi Data

| Aspek Risiko | Mitigasi Implementasi |
|---|---|
| **Akses tidak sah (RBAC)** | Helper `requireRole(['admin'])` / `requireRole(['petugas'])` di setiap Route Handler + pengecekan `laporan.instansiId === session.instansiId` untuk Petugas. |
| **Manipulasi riwayat** | Tidak ada rute atau fungsi aplikasi untuk `update`/`delete` pada `status_log`. |
| **SQL Injection & XSS** | Query melalui Prisma ORM (parameterized); React melakukan *escaping* otomatis; dilarang memakai `dangerouslySetInnerHTML`. |
| **Session Hijacking** | Cookie sesi memakai flag `HttpOnly`, `Secure` (produksi), `SameSite=Lax`. |
| **Brute Force & Spam** | Rate limit 5 percobaan login/menit/IP; validasi maks. 10 laporan baru per akun Warga per hari di `ReportService`. |
| **Kebocoran Privasi** | `serializePublicLaporan` terpisah, EXIF dibuang via `sharp`, koordinat dibulatkan, `.env` masuk `.gitignore`. |

---

## 7. Strategi Deployment & Hosting

| Aspek | Ketentuan |
|---|---|
| **Database & Storage** | **Supabase** (1 proyek: PostgreSQL + 1 public bucket `laporwarga-media` untuk foto). |
| **Hosting Aplikasi** | **Vercel** terhubung langsung ke repositori GitHub (*monorepo*), otomatis **HTTPS**. |
| **Environment Variables** | `DATABASE_URL` (pooled), `DIRECT_URL` (untuk migrasi Prisma), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`. |
| **Perintah Build** | `prisma generate && next build` (migrasi dijalankan via `npx prisma migrate deploy` dan *seeder* via `npx prisma db seed`). |
| **Aturan Deploy Awal** | **Deploy pertama wajib dilakukan pada Senin, 14 Desember 2026**, agar seluruh pengujian fitur dan unggah foto ke Supabase Storage langsung diverifikasi di lingkungan produksi asli. |

---

## 8. Hubungan dengan Dokumen Proyek

Dokumen ini harus dibaca bersama:

* **PRD LaporWarga v1.2** (`PRD_LaporWarga_Final.md`) — sumber kebenaran ruang lingkup MVP, peran, dan aturan bisnis.
* **Design System LaporWarga v1.0** (`Design-System.md`) — acuan visual, komponen kustom, dan standar responsif.
* **Execution Plan LaporWarga v1.0** (`Execution-Plan.md`) — jadwal harian, data demo (*seeder*), skrip video, dan *checklist* pengumpulan.

---

**Akhir dokumen — Technical Specification LaporWarga v2.0**