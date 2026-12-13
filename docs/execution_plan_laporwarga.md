# Execution Plan — LaporWarga

**Dokumen:** Rencana Eksekusi, Panduan Tim, Data Demo, Skrip Video, & Checklist Pengumpulan  
**Produk:** LaporWarga — *Lapor, Pantau, Tuntas.*  
**Kompetisi:** TECHCOMFEST 2027 · Web Application Competition  
**Sub-tema:** Smart Governance & Public Service · SDG 16  
**Versi:** 1.0 — Final untuk eksekusi sprint MVP  
**Tanggal:** 12 Desember 2026  
**Status:** Panduan operasional harian hingga pengumpulan karya.

---

## 0. Tujuan Dokumen

Dokumen ini menjadi panduan operasional tim **LaporWarga** selama masa pengerjaan efektif **12–17 Desember 2026** menuju batas akhir pengumpulan **18 Desember 2026 pukul 23.59 WIB**. Seluruh target harian, spesifikasi data demo, dan skrip video diturunkan dari **PRD LaporWarga v1.2**, **Design System v1.0**, dan **Tech-Spec v1.0**.

### Aturan main sprint

1. **Freeze spesifikasi.** Tidak ada penambahan fitur baru di luar MVP PRD v1.2 sampai seluruh alur inti berjalan stabil di *hosting* asli.
2. **Deploy lebih awal.** *Deploy* pertama ke *hosting* HTTPS dilakukan pada **Minggu, 13 Desember 2026**, bukan di hari terakhir.
3. **Target kumpul H-1.** Seluruh tautan karya (Web Hosting, GitHub Monorepo, Video Demo) ditargetkan terkumpul pada **Kamis, 17 Desember 2026 malam**. Hari Jumat, 18 Desember hanya digunakan sebagai cadangan darurat.

---

## 1. Pembagian Peran & Tanggung Jawab (Tim 3 Orang)

| Peran | Fokus Utama | Tanggung Jawab Kunci |
|---|---|---|
| **Dev A — Backend & DevOps** | Laravel, Database, Keamanan, Hosting | Inisialisasi *monorepo*, migrasi & model, autentikasi + RBAC, `ReportService`, `StatusService`, `DuplicateService`, `PublicLaporanResource`, *deployment* HTTPS, dan *unit/feature test*. |
| **Dev B — Frontend & UI/UX** | React, Inertia.js, Tailwind, Peta | Implementasi token `Design-System.md`, komponen kustom (tanpa *template*), Wizard Lapor 3 langkah + Leaflet, halaman Publik (Beranda, Lacak, Detail, Dashboard), Panel Admin & Petugas, serta responsif `360 px`. |
| **C — PM, QA, & Demo** | Administrasi, Data Demo, Uji, Video | Memastikan status pendaftaran tim *Verified*, menyiapkan data simulasi & foto bebas lisensi untuk `DemoSeeder`, pengujian *end-to-end* di HP/desktop, menyusun `README.md`, serta merekam & menyunting video demo. |

---

## 2. Jadwal Kerja Harian (Sprint 12–17 Desember 2026)

| Hari & Tanggal | Fokus Utama | Target Selesai (Deliverables) |
|---|---|---|
| **Hari 1** · Sab, 12 Des *(Malam)* | **Administrasi & Fondasi** | • Pastikan pendaftaran tim, pembayaran, dan berkas PDF gabungan sudah diunggah ke portal.<br>• Buat 1 repo GitHub (*monorepo*) + skeleton Laravel 11 + Inertia + React + Tailwind.<br>• Selesaikan migrasi 7 tabel, autentikasi, dan middleware RBAC (`warga`, `petugas`, `admin`). |
| **Hari 2** · Min, 13 Des | **Alur Lapor & Deploy Pertama** | • Bangun komponen dasar UI (`Button`, `Badge`, `Card`, `FormField`, `Layout`).<br>• Selesaikan Wizard Lapor 3 langkah, peta Leaflet, kompresi foto + hapus EXIF, dan generator tiket.<br>• **Wajib: *Deploy* pertama ke *hosting* HTTPS** dan pastikan unggah foto berjalan persisten. |
| **Hari 3** · Sen, 14 Des | **Alur Operasional (Admin & Petugas)** | • Implementasi `StatusService` (*append-only log* + hitung `sla_tenggat`).<br>• Bangun Panel Admin (antrean, verifikasi + pilih instansi/prioritas, tolak dengan alasan).<br>• Bangun Panel Petugas (daftar tugas instansi, ubah ke Diproses, Selesai + wajib foto bukti). |
| **Hari 4** · Sel, 15 Des | **Transparansi & Data Simulasi** | • Bangun halaman Beranda, Lacak Tiket tanpa login, dan Detail Laporan (*before–after* + linimasa).<br>• Implementasi deteksi laporan serupa (Haversine 50m) + fitur Dukung.<br>• Bangun Dashboard Publik (peta sebaran, kartu statistik, grafik kategori, peringkat instansi) + label **"Data Simulasi"**.<br>• Jalankan `DemoSeeder` (40–60 laporan simulasi) di *hosting* asli. |
| **Hari 5** · Rab, 16 Des | **QA, Keamanan, & Rekam Video** | • Uji *end-to-end* 3 peran + Publik langsung di *hosting* asli (cek layar HP `360 px`).<br>• Cek privasi API publik (tidak ada email/ID bocor, `is_anonim` berfungsi, koordinat dibulatkan).<br>• Uji Lighthouse Mobile (Performance $\ge 80$, Accessibility $\ge 90$) dan perbaiki *bug* kritis.<br>• Finalisasi `README.md` dan rekam seluruh klip video demo. |
| **Hari 6** · Kam, 17 Des | **Finalisasi & Kumpul Aman** | • Sunting video demo (1080p, 4–5 menit), unggah ke Google Drive, setel akses **Anyone with the link (Viewer)**.<br>• Uji seluruh tautan (Web, GitHub, Drive) menggunakan jendela penyamaran (*incognito*).<br>• **Kumpulkan karya di portal Techcomfest malam ini.** |
| **Batas** · Jum, 18 Des | **Cadangan Darurat** | • Hanya untuk perbaikan mendesak jika ada temuan kritis. **Batas mutlak: 23.59 WIB.** |

---

## 3. Aturan Pemangkasan Fitur (*Scope Cut Priority*)

Jika waktu pengerjaan mepet, pangkas fitur mulai dari urutan paling atas tanpa mengganggu alur inti:

1. **Boleh dipangkas lebih dulu:** Filter rentang tanggal di Dashboard Publik (cukup tampilkan agregat keseluruhan).
2. **Boleh dipangkas kedua:** Fitur *clustering* peta lanjutan (cukup *marker* standar Leaflet dengan warna status).
3. **Boleh dipangkas ketiga:** Pengujian otomatis non-kritis (utamakan uji manual menyeluruh di *hosting* asli).
4. **Dilarang keras dipangkas:** Nomor tiket unik, log status *append-only*, foto bukti wajib saat Selesai (*before–after*), Dashboard Publik, label "Data Simulasi", dan `DemoSeeder`.

---

## 4. Panduan Setup Lokal & Aturan Git (Bahan `README.md`)

Bagian ini menjadi acuan kerja tim sekaligus draf langsung untuk `README.md` di repositori GitHub.

### 4.1 Prasyarat & instalasi lokal

* **Prasyarat:** PHP $\ge 8.3$, Composer, Node.js $\ge 20$, MySQL 8 / PostgreSQL.
* **Langkah menjalankan:**
  ```bash
  git clone <url-repo-monorepo-laporwarga>
  cd laporwarga
  composer install
  npm install
  cp .env.example .env
  php artisan key:generate
  # Sesuaikan kredensial DB di file .env
  php artisan migrate --seed
  php artisan storage:link
  npm run dev
  php artisan serve
  ```

### 4.2 Aturan Git & kebersihan repositori

* **Branching sederhana:** Gunakan `main` untuk kode siap *deploy*, dan branch fitur singkat (`feat/lapor-wizard`, `feat/admin-panel`, `feat/dashboard`) yang di-*merge* setiap selesai satu modul.
* **Format commit:** Gunakan awalan jelas: `feat:`, `fix:`, `style:`, `docs:`, `chore:`.
* **Keamanan repo:** Pastikan `.env`, `node_modules/`, `vendor/`, dan file rahasia lain masuk `.gitignore`. Periksa riwayat *commit* sebelum repositori dibuka untuk juri.
* **Verifikasi kode AI:** Setiap anggota tim wajib memahami modul yang dikerjakannya (termasuk bagian yang dibantu AI) untuk persiapan tanya jawab *source code* apabila lolos babak final.

---

## 5. Spesifikasi Data Demo (`DemoSeeder`)

Aplikasi yang di-*hosting* tidak boleh kosong saat dibuka juri. Seluruh data contoh wajib diberi keterangan **"Data Simulasi"** pada Beranda dan Dashboard Publik.

### 5.1 Akun demo (cantumkan di `README.md` & form pengumpulan)

| Peran | Email Demo | Kata Sandi Demo | Keterangan |
|---|---|---|---|
| **Warga** | `warga@laporwarga.demo` | `LaporWarga2026!` | Akun pelapor untuk uji buat laporan & dukung |
| **Admin** | `admin@laporwarga.demo` | `AdminWarga2026!` | Akun verifikator antrean & penugasan SLA |
| **Petugas** | `petugas.pu@laporwarga.demo` | `PetugasWarga2026!` | Akun petugas instansi (Unit Pemeliharaan Jalan) |

### 5.2 Data master & laporan simulasi

* **4 Instansi generik** *(hindari nama dinas asli agar tidak menimbulkan klaim)*:
  1. Unit Pemeliharaan Jalan & Jembatan
  2. Unit Penerangan Jalan Umum
  3. Unit Kebersihan & Persampahan
  4. Unit Drainase & Fasilitas Umum
* **5 Kategori** (masing-masing terhubung ke `instansi_id` default): Jalan Rusak, Lampu Jalan Mati, Tumpukan Sampah, Drainase Tersumbat, Fasilitas Umum Rusak.
* **40–60 Laporan simulasi:** Tersebar di satu wilayah kota umum dengan variasi seluruh status (`Diterima`, `Diverifikasi`, `Diproses`, `Selesai`, `Ditolak`), rentang tanggal 30 hari terakhir agar grafik realistis, beberapa laporan dengan status melewati SLA, minimal 10 laporan `Selesai` lengkap dengan foto *before–after*, dan minimal 2 laporan `Ditolak` beserta alasan yang jelas.
* **Aset foto:** Gunakan foto dokumentasi sendiri atau foto bebas lisensi (*Unsplash/Pexels*) yang sudah dikompres dan tanpa wajah/data pribadi orang lain.

---

## 6. Skrip Video Demo (Target 4–5 Menit — Bobot 20%)

Video demo dinilai dari kejelasan, keruntutan alur, dan kemudahan memahami konsep.

| Waktu | Bagian | Narasi Kunci | Visual Layar |
|---|---|---|---|
| **0:00 – 0:30** | **Masalah & Tema** | Jelaskan masalah aduan fasilitas publik yang sering hilang tanpa kabar, ganda, dan tanpa bukti tuntas. Sebutkan Sub-Tema 1 (*Smart Governance*) & kontribusi **SDG 16**. | Tampilan singkat masalah & halaman pembuka. |
| **0:30 – 1:00** | **Solusi LaporWarga** | Perkenalkan **LaporWarga** (*Lapor, Pantau, Tuntas*) dan 3 janji utamanya: nomor tiket tanpa login, log status *append-only*, dan wajib foto bukti *before–after*. | Jelajah singkat Beranda (tunjukkan label Data Simulasi). |
| **1:00 – 2:10** | **Demo Warga** | Login Warga $\rightarrow$ buka Wizard Lapor 3 langkah $\rightarrow$ pilih kategori & titik peta $\rightarrow$ tunjukkan deteksi laporan serupa & fitur Dukung $\rightarrow$ unggah foto, pilih opsi **Warga Anonim**, kirim $\rightarrow$ dapat nomor tiket. | Rekaman layar responsif (desktop/HP). |
| **2:10 – 3:20** | **Demo Admin & Petugas** | Login Admin $\rightarrow$ buka antrean $\rightarrow$ verifikasi, pilih instansi & prioritas (SLA otomatis) $\rightarrow$ pindah ke akun Petugas $\rightarrow$ ubah ke Diproses $\rightarrow$ selesaikan dengan unggah foto bukti wajib. | Rekaman layar Panel Admin & Panel Petugas. |
| **3:20 – 4:10** | **Transparansi Publik** | Logout $\rightarrow$ lacak tiket barusan tanpa login $\rightarrow$ tunjukkan linimasa permanen, identitas "Warga Anonim", dan foto *before–after* $\rightarrow$ buka Dashboard Publik (peta sebaran, grafik, peringkat instansi). | Halaman Lacak, Detail Tiket, & Dashboard Publik. |
| **4:10 – 4:45** | **Arsitektur & Keamanan** | Jelaskan singkat *monorepo* Laravel + Inertia + React, keamanan data (EXIF dibuang, koordinat dibulatkan, RBAC, *append-only log*). | Diagram arsitektur dari `Tech-Spec.md`. |
| **4:45 – 5:00** | **Penutup** | Ringkas dampak solusi, tampilkan tautan web *hosting* & repositori GitHub. | Logo LaporWarga & URL. |

**Tips produksi:** Rekam resolusi `1080p`, audio jernih tanpa *noise*, gunakan data `DemoSeeder`, jangan memperlihatkan kata sandi pribadi atau file `.env`, dan unggah ke Google Drive dengan akses **Viewer**.

---

## 7. Checklist Pengumpulan & Tahap Lanjutan

### 7.1 Checklist sebelum klik "Kumpulkan Karya" (Target: 17 Des Malam)

- [ ] Status tim di portal Techcomfest sudah **Verified** (berkas PDF gabungan & pembayaran).
- [ ] Tautan **Web Hosting Publik (HTTPS)** aktif, cepat, dan dapat dibuka tanpa login awal.
- [ ] Seluruh fitur MVP pada *Definition of Done* PRD v1.2 berjalan tanpa *error* di *hosting* asli.
- [ ] Tautan **Repositori GitHub (Monorepo)** bersifat publik/dapat diakses juri, berisi `README.md` lengkap (cara jalan + 3 akun demo) dan folder `docs/`.
- [ ] Tautan **Video Demo di Google Drive** berdurasi 4–5 menit, penamaan sesuai ketentuan, dan akses disetel **Anyone with the link — Viewer**.
- [ ] Seluruh 3 tautan sudah diuji ulang menggunakan **jendela penyamaran (*incognito*)**.
- [ ] Karya berhasil dikumpulkan sebelum batas mutlak **18 Desember 2026 pukul 23.59 WIB**.

*(Jika ada kendala teknis portal/verifikasi, segera hubungi narahubung Web Application di Rulebook: Abimanyu `0856-4232-4087`, Ziddan `0821-3892-7414`, atau Labib `0896-0369-2648`.)*

### 7.2 Pengingat pasca-pengumpulan (Jika Lolos Final)

* **Pengumuman 10 Besar:** 6 Januari 2027 (Instagram `@techcomfest`).
* **Konfirmasi Finalis (Wajib):** 2–9 Januari 2027 melalui WhatsApp narahubung Web Application (Abimanyu). Terlambat konfirmasi berakibat diskualifikasi.
* **Babak Final Luring:** 27 Januari 2027 di Politeknik Negeri Semarang. Siapkan demo langsung + cadangan rekaman video serta penguasaan penuh *source code*.

---

## 8. Hubungan dengan Dokumen Proyek

Dokumen ini melengkapi paket dokumentasi inti LaporWarga di folder `docs/`:

1. `PRD_LaporWarga_Final.md` (v1.2) — Produk, ruang lingkup MVP, dan aturan bisnis.
2. `Design-System.md` (v1.0) — Panduan visual, komponen kustom, dan responsivitas.
3. `Tech-Spec.md` (v1.0) — Arsitektur *monorepo*, database, API/rute, dan keamanan.
4. `Execution-Plan.md` (v1.0) — Jadwal *sprint*, panduan tim, data demo, skrip video, dan *checklist* pengumpulan.

---

**Akhir dokumen — Execution Plan LaporWarga v1.0**