# Technical Specification — LaporWarga

**Dokumen:** Technical Specification (Arsitektur, Database, API, Keamanan, & Deployment)  
**Produk:** LaporWarga — *Lapor, Pantau, Tuntas.*  
**Kompetisi:** TECHCOMFEST 2027 · Web Application Competition  
**Sub-tema:** Smart Governance & Public Service · SDG 16  
**Versi:** 1.0 — Final untuk pengembangan MVP  
**Tanggal:** 12 Desember 2026  
**Status:** Acuan teknis resmi implementasi kode dan *deployment* MVP.

---

## 0. Tujuan Dokumen

Dokumen ini menetapkan rancangan teknis **LaporWarga** sebagai panduan implementasi bagi tim pengembang. Seluruh keputusan arsitektur, skema database, rute aplikasi, logika bisnis, dan keamanan di dalam dokumen ini diturunkan langsung dari **PRD LaporWarga v1.2** dan **Design System LaporWarga v1.0**.

### Prinsip teknis pengembangan

1. **Monolit modular (*monorepo*).** Satu aplikasi Laravel + Inertia.js + React dalam satu repositori GitHub agar mematuhi ketentuan *monorepo* rulebook, mempercepat *sprint*, dan meminimalkan *bug* integrasi.
2. **Aturan bisnis terpusat.** Seluruh transisi status, perhitungan SLA, dan validasi bukti penyelesaian dikunci di lapisan *Service* (`StatusService`), bukan tersebar di *Controller*.
3. **Privasi bawaan (*privacy by design*).** Data publik dikirim melalui *Resource* khusus yang menyaring data pribadi, membulatkan koordinat, dan membuang metadata EXIF foto sejak proses unggah.
4. **Tanpa *template* jadi.** Seluruh komponen UI dibangun mandiri dengan Tailwind CSS mengacu pada `Design-System.md`, bukan menyalin *template* admin atau *website builder*.

---

## 1. Arsitektur Sistem & Tech Stack

### 1.1 Gambaran arsitektur

LaporWarga berjalan sebagai satu aplikasi web monolit. Setiap permintaan melewati rantai yang seragam: **Middleware** (autentikasi, RBAC, pembatas laju) $\rightarrow$ **Controller** (validasi *Form Request*) $\rightarrow$ **Service** (logika bisnis & transaksi database) $\rightarrow$ **Model Eloquent** (akses database & *append-only log*).

```mermaid
flowchart TB
    subgraph Aktor
        W["Warga<br/>(Lapor, Lacak, Dukung)"]
        PA["Petugas & Admin<br/>(Verifikasi, Tugaskan, Selesai)"]
        P["Publik (Tanpa Login)<br/>(Peta, Statistik, Lacak Tiket)"]
    end

    subgraph App["Aplikasi LaporWarga (Laravel 11 + Inertia.js + React — Monorepo)"]
        MW["Middleware<br/>(Auth, EnsureRole, Rate Limit)"]
        CTRL["Controller & FormRequest<br/>(Validasi Input & Respon Inertia/JSON)"]
        SVC["Service Layer<br/>(ReportService, StatusService, DuplicateService)"]
        MDL["Model Eloquent & Resource<br/>(Data Relasional, Log Permanen, PublicLaporanResource)"]
        MW --> CTRL --> SVC --> MDL
    end

    subgraph Storage["Penyimpanan & Layanan"]
        DB[("Database<br/>MySQL 8 / PostgreSQL")]
        FS[("Penyimpanan Foto<br/>Disk Lokal Persisten / S3")]
        MAP["Peta<br/>Leaflet + OpenStreetMap"]
    end

    W --> MW
    PA --> MW
    P --> MW
    MDL --> DB
    SVC --> FS
    App --> MAP
```

### 1.2 Stack teknologi

| Komponen | Pilihan | Alasan pemilihan |
|---|---|---|
| **Backend** | Laravel 11 (PHP 8.3) | Autentikasi sesi, validasi, ORM, *rate limiting*, dan migrasi bawaan mempercepat pengembangan MVP. |
| **Frontend** | React + Inertia.js | Pengalaman seperti SPA tanpa perlu membangun *REST API* terpisah dan tanpa kerumitan CORS. |
| **Styling** | Tailwind CSS | Memudahkan implementasi token warna, tipografi, dan *grid* dari `Design-System.md` secara orisinal. |
| **Database** | MySQL 8 atau PostgreSQL | Relasional, mendukung transaksi ACID, dan mudah di-*hosting*. |
| **Peta** | Leaflet + OpenStreetMap | Gratis, ringan, dan tidak memerlukan *API key* berbayar. |
| **Grafik** | Recharts atau Chart.js | Ringan untuk visualisasi statistik kategori dan status di Dashboard Publik. |
| **Pemrosesan Foto** | Kompresi sisi klien + Intervention Image (server) | Memperkecil ukuran unggahan (lebar maks. 1600 px) sekaligus membuang metadata EXIF di server. |
| **Pengujian** | Pest / PHPUnit | Menguji transisi status, hak akses peran, dan keamanan respons API publik. |

---

## 2. Struktur Monorepo

Seluruh kode *backend*, *frontend*, dokumentasi, dan pengujian berada dalam satu repositori GitHub.

```text
laporwarga/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── PublicController.php       # Beranda, Lacak, Detail Publik, Dashboard
│   │   │   ├── LaporanController.php      # Wizard Lapor, Laporan Saya, Dukung
│   │   │   ├── Admin/
│   │   │   │   └── AntreanController.php  # Antrean, Verifikasi, Tolak
│   │   │   └── Petugas/
│   │   │       └── TugasController.php    # Daftar Tugas, Diproses, Selesai
│   │   ├── Middleware/
│   │   │   └── EnsureRole.php             # RBAC (warga, petugas, admin)
│   │   ├── Requests/                      # StoreLaporanRequest, VerifikasiRequest, dll.
│   │   └── Resources/
│   │       └── PublicLaporanResource.php  # Penyaring data publik & anonimitas
│   ├── Models/                            # User, Instansi, Kategori, Laporan, LaporanMedia, StatusLog, Dukungan
│   └── Services/
│       ├── ReportService.php              # Buat laporan, tiket unik, hapus EXIF
│       ├── StatusService.php              # State machine status, SLA, append-only log
│       └── DuplicateService.php           # Pencarian Haversine radius 50m
├── database/
│   ├── migrations/
│   └── seeders/
│       └── DemoSeeder.php                 # Master data, 3 akun demo, 40-60 laporan simulasi
├── docs/
│   ├── PRD_LaporWarga_Final.md
│   ├── Design-System.md
│   ├── Tech-Spec.md
│   └── Execution-Plan.md
├── resources/js/
│   ├── Components/                        # Komponen kustom (Button, Badge, Card, MapPicker, Timeline, dll.)
│   ├── Layouts/                           # PublicLayout, OperationalLayout (Sidebar)
│   ├── Lib/                               # Kompresi gambar klien, format tanggal
│   └── Pages/
│       ├── Public/                        # Beranda, Lacak, Detail, Dashboard
│       ├── Warga/                         # Lapor (Wizard 3 langkah), Konfirmasi, LaporanSaya
│       ├── Admin/                         # Antrean, DetailVerifikasi
│       └── Petugas/                       # DaftarTugas, DetailTugas
├── routes/
│   └── web.php
├── tests/
│   ├── Unit/
│   └── Feature/
└── README.md
```

---

## 3. Desain Database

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
        bigint id PK
        string nama
        string email UK
        string password
        enum peran "warga, petugas, admin"
        bigint instansi_id FK "nullable, wajib utk petugas"
        timestamp created_at
    }

    instansi {
        bigint id PK
        string nama
        string wilayah
    }

    kategori {
        bigint id PK
        string nama
        bigint instansi_id FK "instansi default"
    }

    laporan {
        bigint id PK
        string tiket UK
        bigint user_id FK
        bigint kategori_id FK
        bigint instansi_id FK "nullable saat baru"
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
        bigint id PK
        bigint laporan_id FK
        string path
        enum jenis "awal, bukti"
        timestamp created_at
    }

    status_log {
        bigint id PK
        bigint laporan_id FK
        bigint user_id FK
        string status_dari "nullable saat baru"
        string status_ke
        text catatan "nullable"
        timestamp created_at
    }

    dukungan {
        bigint id PK
        bigint laporan_id FK
        bigint user_id FK
        timestamp created_at
    }
```

### 3.2 Spesifikasi tabel dan indeks

| Tabel | Kolom kunci & tipe | Indeks & aturan integritas |
|---|---|---|
| `users` | `id`, `nama` (60), `email` (unique), `password` (hash), `peran` (`warga`, `petugas`, `admin`), `instansi_id` (nullable FK) | `email` unik. Akun `petugas` wajib memiliki `instansi_id`. |
| `instansi` | `id`, `nama`, `wilayah` | Diisi via `DemoSeeder` (4 instansi generik, tanpa nama instansi asli). |
| `kategori` | `id`, `nama`, `instansi_id` (FK) | `instansi_id` menentukan instansi *default* saat Admin memverifikasi. |
| `laporan` | `id`, `tiket` (unique), `user_id`, `kategori_id`, `instansi_id` (nullable), `judul` (100), `deskripsi` (text), `lat` (10,7), `lng` (10,7), `alamat` (200, nullable), `status`, `prioritas` (nullable), `is_anonim` (boolean), `verified_at`, `sla_tenggat`, `selesai_at` | Index pada `tiket` (unique), `status`, `kategori_id`, `sla_tenggat`, dan komposit `(lat, lng)`. |
| `laporan_media` | `id`, `laporan_id` (FK), `path`, `jenis` (`awal`, `bukti`) | Minimal 1 foto `awal` saat buat laporan; minimal 1 foto `bukti` saat status menjadi `selesai`. |
| `status_log` | `id`, `laporan_id` (FK), `user_id` (FK), `status_dari` (nullable), `status_ke`, `catatan` (nullable), `created_at` | *Append-only*: tidak memakai `updated_at`. Model menolak metode `update()` dan `delete()`. |
| `dukungan` | `id`, `laporan_id` (FK), `user_id` (FK), `created_at` | Unique composite index `(laporan_id, user_id)` untuk mencegah dukungan ganda. |

---

## 4. Desain API & Rute Aplikasi

Aplikasi memakai rute web Laravel + Inertia untuk halaman, ditambah endpoint JSON ringan untuk peta, statistik, dan deteksi laporan serupa. Seluruh rute pengubah data dilindungi CSRF dan middleware peran.

### 4.1 Daftar rute

| Metode & Rute | Peran | Fungsi |
|---|---|---|
| `GET /` | Publik | Beranda: ringkasan statistik, tombol Lapor, kolom Lacak, dan laporan selesai terbaru. |
| `GET /lacak` | Publik | Halaman pencarian tiket tanpa login. |
| `GET /laporan/{tiket}` | Publik | Detail laporan publik, linimasa status, dan perbandingan foto *before–after*. |
| `GET /dashboard` | Publik | Dashboard Publik: peta sebaran, statistik, grafik kategori, dan peringkat kinerja instansi. |
| `GET /api/publik/peta` | Publik | JSON titik laporan (tiket, kategori, status, koordinat dibulatkan). |
| `GET /api/publik/statistik` | Publik | JSON agregat jumlah per status/kategori, rata-rata waktu penanganan, kinerja instansi. |
| `GET/POST /daftar`, `/masuk`, `/keluar` | Tamu / Semua | Registrasi Warga, login (dibatasi 5x/menit/IP), dan logout. |
| `GET /lapor` | Warga | Wizard buat laporan 3 langkah. |
| `GET /api/laporan/serupa` | Warga | JSON maks. 5 laporan aktif serupa (kategori sama, radius 50m, 30 hari terakhir). |
| `POST /laporan` | Warga | Simpan laporan baru (maks. 10/hari/akun), kembalikan ke halaman konfirmasi tiket. |
| `GET /laporan/{tiket}/konfirmasi` | Warga | Halaman konfirmasi nomor tiket besar + tombol salin. |
| `POST /laporan/{id}/dukung` | Warga | Tambah dukungan pada laporan milik pengguna lain (1x per laporan). |
| `GET /laporan-saya` | Warga | Daftar laporan milik Warga yang sedang login. |
| `GET /admin/antrean` | Admin | Antrean laporan `diterima` (urut terlama / dukungan terbanyak) & indikator melewati SLA. |
| `GET /admin/laporan/{id}` | Admin | Detail lengkap laporan (termasuk identitas asli pelapor untuk moderasi). |
| `POST /admin/laporan/{id}/verifikasi` | Admin | Verifikasi laporan, set `instansi_id` & `prioritas`, hitung `sla_tenggat`. |
| `POST /admin/laporan/{id}/tolak` | Admin | Tolak laporan dengan alasan wajib. |
| `GET /petugas/tugas` | Petugas | Daftar tugas khusus instansi Petugas, urut prioritas & tenggat SLA. |
| `GET /petugas/tugas/{id}` | Petugas | Detail tugas (tanpa identitas asli pelapor). |
| `POST /petugas/laporan/{id}/proses` | Petugas | Ubah status `diverifikasi` $\rightarrow$ `diproses` + catatan wajib. |
| `POST /petugas/laporan/{id}/selesai` | Petugas | Ubah status `diproses` $\rightarrow$ `selesai` + catatan & minimal 1 foto bukti wajib. |

### 4.2 Aturan respons API publik (`PublicLaporanResource`)

Setiap data yang dikirim ke halaman publik (`/laporan/{tiket}`, `/api/publik/peta`, `/dashboard`) wajib melewati `PublicLaporanResource`:
- **Identitas pelapor:** Jika `is_anonim === true`, kirim `nama_pelapor: "Warga Anonim"`. Jika `false`, kirim `nama_pelapor: $this->user->nama`.
- **Field terlarang:** `email`, `user_id`, `password`, dan data akun lain **tidak pernah** disertakan.
- **Koordinat publik:** Bulatkan `lat` dan `lng` ke 3 angka di belakang koma (akurasi sekitar $\pm 110$ meter) agar tidak mengungkap alamat rumah pribadi.
- **Linimasa publik:** Hanya menampilkan `peran` dan `nama_instansi` pelaku perubahan status, bukan nama pribadi staf.

---

## 5. Logika Bisnis Kunci

### 5.1 State machine & SLA (`StatusService`)

Seluruh perubahan status wajib melewati `StatusService::ubah()` untuk menegakkan aturan alur status, *append-only log*, perhitungan SLA, dan kewajiban foto bukti.

```php
const TRANSISI = [
    'diterima'     => ['diverifikasi', 'ditolak'],
    'diverifikasi' => ['diproses'],
    'diproses'     => ['selesai'],
];

const SLA_HARI = [
    'tinggi' => 3,
    'sedang' => 7,
    'rendah' => 14,
];

public function ubah(
    Laporan $laporan,
    string $statusKe,
    User $pelaku,
    ?string $catatan = null,
    ?string $pathFotoBukti = null,
    ?int $instansiId = null,
    ?string $prioritas = null
): void {
    abort_unless(
        in_array($statusKe, self::TRANSISI[$laporan->status] ?? [], true),
        422,
        'Transisi status tidak valid.'
    );

    if ($statusKe === 'ditolak') {
        abort_if(blank($catatan), 422, 'Alasan penolakan wajib diisi.');
    }

    if ($statusKe === 'diverifikasi') {
        abort_if(! $instansiId || ! isset(self::SLA_HARI[$prioritas]), 422, 'Instansi dan prioritas wajib dipilih.');
    }

    if ($statusKe === 'diproses') {
        abort_if(blank($catatan), 422, 'Catatan mulai penanganan wajib diisi.');
    }

    if ($statusKe === 'selesai') {
        abort_if(blank($catatan) || blank($pathFotoBukti), 422, 'Catatan dan foto bukti penyelesaian wajib diisi.');
    }

    DB::transaction(function () use ($laporan, $statusKe, $pelaku, $catatan, $pathFotoBukti, $instansiId, $prioritas) {
        StatusLog::create([
            'laporan_id'  => $laporan->id,
            'user_id'     => $pelaku->id,
            'status_dari' => $laporan->status,
            'status_ke'   => $statusKe,
            'catatan'     => $catatan,
        ]);

        $update = ['status' => $statusKe];

        if ($statusKe === 'diverifikasi') {
            $update['instansi_id'] = $instansiId;
            $update['prioritas']   = $prioritas;
            $update['verified_at'] = now();
            $update['sla_tenggat'] = now()->addDays(self::SLA_HARI[$prioritas]);
        }

        if ($statusKe === 'selesai') {
            $update['selesai_at'] = now();
            LaporanMedia::create([
                'laporan_id' => $laporan->id,
                'path'       => $pathFotoBukti,
                'jenis'      => 'bukti',
            ]);
        }

        $laporan->update($update);
    });
}
```

### 5.2 Pembuatan nomor tiket unik

- Format: `LW-YYYYMMDD-XXXX` (contoh: `LW-20261213-4821`).
- Dibuat di dalam `DB::transaction()` menggunakan angka/karakter acak 4 digit dan dilindungi *unique index* di kolom `laporan.tiket`. Jika terjadi tabrakan (*collision*), ulangi generasi hingga unik.

### 5.3 Deteksi laporan serupa (`DuplicateService`)

- Mencari laporan dengan `kategori_id` sama, `status` dalam `['diterima', 'diverifikasi', 'diproses']`, dibuat dalam 30 hari terakhir (`created_at >= now()->subDays(30)`), dan jarak $\le 50$ meter menggunakan rumus **Haversine** di query SQL.
- Mengembalikan maksimal 5 laporan terdekat.

### 5.4 Pemrosesan foto & penghapusan EXIF

1. **Sisi klien (React):** Validasi format (JPG, PNG, WebP) dan ukuran maks. 5 MB, lalu kompres gambar ke lebar maksimal `1600 px` sebelum dikirim.
2. **Sisi server (Laravel):** Validasi ulang MIME type, simpan dengan nama file acak (`Str::uuid()`), lalu *re-encode* gambar memakai `Intervention Image` untuk memastikan seluruh metadata EXIF (termasuk GPS foto) terbuang permanen.

---

## 6. Keamanan & Privasi Data

| Aspek Risiko | Mitigasi Implementasi |
|---|---|
| **Akses tidak sah (RBAC)** | Middleware `EnsureRole` pada grup rute + *Policy* pada aksi Petugas (`$laporan->instansi_id === $user->instansi_id`). |
| **Manipulasi riwayat** | `StatusLog` menonaktifkan `update` dan `delete` di level model (`booted()` melempar *exception*), tanpa rute edit/hapus. |
| **SQL Injection & XSS** | Query memakai Eloquent/parameter binding; React melakukan *escaping* otomatis; dilarang memakai `dangerouslySetInnerHTML`. |
| **CSRF** | Token CSRF bawaan Laravel & Inertia aktif pada seluruh permintaan `POST/PUT/DELETE`. |
| **Brute Force & Spam** | `throttle:5,1` pada rute login; validasi maks. 10 laporan per akun Warga per hari di `ReportService`. |
| **Kebocoran Privasi** | `PublicLaporanResource` terpisah, EXIF dibuang, koordinat publik dibulatkan, `.env` masuk `.gitignore`. |
| **Mode Debug & HTTPS** | Produksi wajib `APP_ENV=production`, `APP_DEBUG=false`, dan seluruh trafik melalui **HTTPS**. |

---

## 7. Strategi Deployment & Hosting

| Aspek | Ketentuan |
|---|---|
| **Target Hosting** | VPS atau platform PaaS PHP + MySQL/PostgreSQL yang aktif 24 jam tanpa *cold start* (hindari *free tier* yang tertidur). |
| **Protokol** | Wajib **HTTPS** aktif dan dapat diakses publik tanpa login awal. |
| **Penyimpanan Foto** | Disk lokal persisten (`storage/app/public` dengan `php artisan storage:link`) atau *object storage* S3-kompatibel agar foto tidak hilang saat *redeploy*. |
| **Perintah Build** | `composer install --no-dev --optimize-autoloader`, `npm ci && npm run build`, `php artisan migrate --force`, `php artisan storage:link`, `php artisan config:cache && php artisan route:cache`. |
| **Aturan Deploy Awal** | **Deploy pertama wajib dilakukan pada Minggu, 13 Desember 2026**, bukan hari terakhir, agar seluruh pengujian fitur dan unggah foto dilakukan di lingkungan produksi asli. |

---

## 8. Strategi Pengujian Ringkas

Mengingat waktu efektif 5–6 hari, pengujian difokuskan pada risiko tertinggi terhadap bobot **Fungsionalitas & Kinerja (30%)**:

| Jenis Uji | Cakupan Prioritas | Kriteria Lulus |
|---|---|---|
| **Unit Test** | `StatusService` (transisi sah/ilegal, hitung `sla_tenggat`, wajib foto bukti), generator tiket, dan Haversine. | 100% lulus. |
| **Feature Test** | RBAC (Warga ditolak di `/admin/*`, Petugas instansi lain ditolak), `PublicLaporanResource` menghormati `is_anonim` dan tidak membocorkan email. | 100% lulus. |
| **Manual E2E (Hosting)** | Alur penuh: Warga Lapor $\rightarrow$ Admin Verifikasi $\rightarrow$ Petugas Proses & Selesai (+ foto bukti) $\rightarrow$ Publik Lacak & Dashboard. | Tanpa *error* 500 atau tombol mati. |
| **Responsif & Kinerja** | Uji di layar `360 px` (Chrome/Safari mobile) dan Lighthouse Mobile pada Beranda, Lapor, serta Dashboard. | Layout tidak patah; Lighthouse Performance $\ge 80$, Accessibility $\ge 90$. |

---

## 9. Hubungan dengan Dokumen Proyek

Dokumen ini harus dibaca bersama:
- **PRD LaporWarga v1.2** (`PRD_LaporWarga_Final.md`) — sumber kebenaran ruang lingkup MVP, peran, dan aturan bisnis.
- **Design System LaporWarga v1.0** (`Design-System.md`) — acuan visual, komponen kustom, dan standar responsif.
- **Execution Plan LaporWarga v1.0** (`Execution-Plan.md`) — jadwal harian, data demo (*seeder*), skrip video, dan *checklist* pengumpulan.

---

**Akhir dokumen — Technical Specification LaporWarga v1.0**