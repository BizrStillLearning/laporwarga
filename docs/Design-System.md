# Design System — LaporWarga

**Dokumen:** UI/UX & Visual Guidelines  
**Produk:** LaporWarga — *Lapor, Pantau, Tuntas.*  
**Kompetisi:** TECHCOMFEST 2027 · Web Application Competition  
**Sub-tema:** Smart Governance & Public Service · SDG 16  
**Versi:** 1.0 — Design Baseline untuk Mockup  
**Tanggal:** 11 Desember 2026  
**Status:** Acuan visual untuk pembuatan mockup di Stitch AI dan implementasi antarmuka MVP.

---

## 0. Tujuan Dokumen

Dokumen ini menetapkan aturan visual dan pengalaman pengguna LaporWarga agar seluruh halaman memiliki identitas yang konsisten. Dokumen ini menjadi acuan ketika tim membuat mockup, membangun komponen antarmuka, dan mengimplementasikan tampilan pada aplikasi web.

Design system ini mengikuti keputusan produk di **PRD LaporWarga v1.2**. Ruang lingkupnya adalah sistem desain untuk MVP kompetisi, bukan rancangan ulang fitur produk.

### Prinsip dasar desain

1. **Terpercaya dan akuntabel.** Tampilan harus terasa seperti layanan publik yang profesional, bukan situs promosi.
2. **Jelas sebelum dekoratif.** Informasi status, nomor tiket, lokasi, dan tindakan utama harus mudah ditemukan.
3. **Mobile-first.** Warga kemungkinan besar membuat dan melacak laporan melalui ponsel.
4. **Satu aksi utama per konteks.** Setiap layar memiliki satu tindakan primer yang paling menonjol.
5. **Aksesibel.** Status tidak boleh dibedakan hanya dengan warna; selalu sertakan label teks atau ikon pendamping.
6. **Konsisten dan ringan.** Gunakan komponen kustom yang dapat dipakai ulang dan hindari animasi atau dekorasi yang memperlambat halaman.

---

## 1. Arah Visual dan Identitas Produk

### 1.1 Karakter visual

LaporWarga menggunakan karakter visual **calm civic technology**: modern, bersih, tenang, mudah dipahami, dan dapat dipercaya.

Identitas mengambil inspirasi dari suasana laut pada tema TECHCOMFEST, tetapi tetap dibuat mandiri agar sesuai dengan konteks layanan publik. Nuansa laut diterapkan melalui warna biru dan cyan, bukan dengan menyalin logo, ilustrasi, atau elemen visual resmi TECHCOMFEST.

**Kata kunci visual:**

- Trustworthy — dapat dipercaya.
- Transparent — terbuka dan mudah diperiksa.
- Calm — tidak ramai atau menekan pengguna.
- Structured — informasi tersusun dan mudah dipindai.
- Accessible — nyaman digunakan di ponsel maupun desktop.

### 1.2 Aturan identitas

- Gunakan logo LaporWarga buatan tim sendiri. Logo harus sederhana dan tetap terbaca pada ukuran kecil.
- Jangan menggunakan logo TECHCOMFEST sebagai logo produk.
- Hindari ilustrasi dekoratif besar yang mengganggu formulir, tabel, peta, dan informasi status.
- Gunakan ikon dengan satu gaya visual yang konsisten; jangan mencampur ikon outline, solid, dan 3D dalam satu tampilan.
- Hindari tampilan dashboard generik yang berasal dari template siap pakai. Susunan halaman dan seluruh komponen harus dirancang khusus untuk alur LaporWarga.

---

## 2. Sistem Warna

Warna inti di bawah mempertahankan token visual yang telah ditentukan pada dokumen desain terpadu LaporWarga. Token tambahan merupakan perluasan untuk kebutuhan state, border, hover, dan aksesibilitas.

### 2.1 Palet warna inti

| Token | Nilai HEX | Penggunaan |
|---|---|---|
| `color.primary` | `#0B4F8A` | Warna merek utama, tombol primer, tautan, header, elemen navigasi aktif. |
| `color.primary-hover` | `#083F70` | Hover tombol primer dan elemen interaktif utama. |
| `color.primary-pressed` | `#062F55` | Kondisi ditekan (*active/pressed*) pada tombol primer. |
| `color.primary-soft` | `#E6F0FA` | Latar elemen terpilih, panel informasi, dan highlight ringan. |
| `color.accent` | `#14A3C7` | Aksen visual, ikon pendukung, garis grafik, dan penanda peta. |
| `color.accent-strong` | `#087C9A` | Aksen interaktif atau teks aksen yang membutuhkan kontras lebih tinggi. |
| `color.accent-soft` | `#E8F7FB` | Latar lembut untuk elemen dengan aksen cyan. |
| `color.background` | `#F5F8FC` | Latar utama halaman aplikasi. |
| `color.surface` | `#FFFFFF` | Kartu, panel, modal, formulir, dan permukaan utama. |
| `color.surface-subtle` | `#F8FAFC` | Latar bagian sekunder dan baris tabel selang-seling bila diperlukan. |
| `color.border` | `#DCE5EF` | Garis batas input, kartu, tabel, dan pemisah. |
| `color.border-strong` | `#B8C8D9` | Garis batas fokus nonaktif atau pemisah yang perlu lebih terlihat. |
| `color.text` | `#0F1B2D` | Teks utama, judul, label penting, dan nilai data. |
| `color.text-muted` | `#51627A` | Teks sekunder, deskripsi, metadata, dan helper text. |
| `color.text-disabled` | `#8B98A9` | Teks pada kontrol nonaktif; jangan gunakan untuk teks penting. |

### 2.2 Warna status laporan

Status selalu ditampilkan dengan **warna + label teks**. Warna indikator mengikuti warna status yang telah ditetapkan; latar dan warna teks dibuat lebih lembut/gelap agar mudah dibaca.

| Status | Warna indikator | Latar badge | Warna teks badge | Makna |
|---|---|---|---|---|
| **Diterima** | `#64748B` | `#F1F5F9` | `#475569` | Laporan sudah masuk dan menunggu verifikasi. |
| **Diverifikasi** | `#2F6FDE` | `#EFF6FF` | `#1D4ED8` | Laporan dinyatakan valid dan sudah ditugaskan. |
| **Diproses** | `#C77D0A` | `#FFF7ED` | `#854D0E` | Laporan sedang ditangani petugas. |
| **Selesai** | `#1B8A5A` | `#ECFDF3` | `#166534` | Penanganan dinyatakan selesai dengan bukti. |
| **Ditolak** | `#C23B3B` | `#FEF2F2` | `#991B1B` | Laporan tidak dilanjutkan dan memiliki alasan penolakan. |

### 2.3 Warna prioritas

Prioritas berbeda dari status. Gunakan label teks dan ikon/penanda kecil; jangan memakai warna prioritas sebagai pengganti status laporan.

| Prioritas | Warna indikator | Latar badge | Teks |
|---|---|---|---|
| Rendah | `#64748B` | `#F1F5F9` | `#475569` |
| Sedang | `#C77D0A` | `#FFF7ED` | `#854D0E` |
| Tinggi | `#C23B3B` | `#FEF2F2` | `#991B1B` |

### 2.4 Warna umpan balik sistem

| Jenis | Warna utama | Latar | Penggunaan |
|---|---|---|---|
| Sukses | `#1B8A5A` | `#ECFDF3` | Laporan terkirim, perubahan berhasil, bukti tersimpan. |
| Informasi | `#2F6FDE` | `#EFF6FF` | Informasi tiket, instruksi, atau pemberitahuan netral. |
| Peringatan | `#C77D0A` | `#FFF7ED` | Tenggat mendekat, laporan serupa ditemukan, atau tindakan perlu diperiksa. |
| Kesalahan | `#C23B3B` | `#FEF2F2` | Validasi gagal, tindakan ditolak, atau kegagalan sistem. |

### 2.5 Aturan kontras dan penggunaan warna

- Teks isi utama memakai `#0F1B2D`; teks sekunder memakai `#51627A`.
- Tombol primer menggunakan teks putih di atas `#0B4F8A`.
- `#14A3C7` tidak digunakan sebagai teks kecil di atas latar putih. Gunakan `#087C9A` untuk teks/link aksen, atau gunakan cyan hanya sebagai aksen dekoratif.
- Untuk badge status, gunakan kombinasi latar lembut dan teks gelap pada tabel status di atas.
- Jangan menaruh teks panjang di atas gradient atau foto.
- Informasi status, prioritas, dan validasi harus tetap dapat dipahami dalam tampilan grayscale atau oleh pengguna yang kesulitan membedakan warna.
- Target kontras teks normal minimal 4.5:1 dan teks besar minimal 3:1. Periksa ulang pasangan warna yang benar-benar dipakai pada mockup dan implementasi.

---

## 3. Tipografi

### 3.1 Keluarga font

| Penggunaan | Font | Weight |
|---|---|---|
| Judul halaman dan heading | **Plus Jakarta Sans** | 600 (Semibold), 700 (Bold) |
| Isi, label, tombol, tabel, formulir | **Inter** | 400 (Regular), 500 (Medium), 600 (Semibold) bila perlu |
| Nomor tiket dan angka statistik | Inter | 600 atau 700; gunakan angka tabular bila tersedia. |

Gunakan fallback sans-serif sistem jika font utama gagal dimuat. Jangan menggunakan lebih dari dua keluarga font pada satu halaman.

### 3.2 Skala ukuran teks

| Token | Ukuran | Line-height | Weight | Contoh |
|---|---:|---:|---|---|
| `text-xs` | 12 px | 18 px | 400/500 | Caption, timestamp, helper text. |
| `text-sm` | 14 px | 21 px | 400/500 | Label sekunder, metadata, isi badge. |
| `text-base` | 16 px | 24 px | 400/500 | Teks isi, input, tombol utama. |
| `text-lg` | 20 px | 28 px | 600 | Heading bagian atau kartu utama. |
| `text-xl` | 24 px | 32 px | 600 | Heading halaman sekunder. |
| `text-2xl` | 32 px | 40 px | 600/700 | Judul halaman utama dan hero. |

### 3.3 Aturan tipografi

- Gunakan kalimat pendek dan bahasa Indonesia yang lugas.
- Hindari paragraf panjang pada dashboard; pecah menjadi heading, ringkasan, dan detail.
- Jangan menggunakan seluruh huruf kapital untuk judul atau tombol, kecuali singkatan.
- Gunakan angka tabular untuk nomor tiket, jumlah laporan, tanggal, dan angka statistik agar mudah disejajarkan.
- Teks isi menggunakan line-height sekitar 1.5.
- Label formulir harus tetap terlihat; placeholder bukan pengganti label.

---

## 4. Spacing, Grid, dan Bentuk

### 4.1 Skala spacing

Gunakan basis kelipatan 4 px. Pilih nilai dari skala ini dan hindari jarak acak yang tidak konsisten.

| Token | Nilai | Penggunaan umum |
|---|---:|---|
| `space-1` | 4 px | Jarak ikon dengan teks atau elemen sangat rapat. |
| `space-2` | 8 px | Jarak label-helper, isi badge, dan elemen kecil. |
| `space-3` | 12 px | Jarak antar kontrol dalam satu kelompok. |
| `space-4` | 16 px | Padding standar komponen dan jarak antar elemen. |
| `space-5` | 20 px | Jarak antar kelompok kecil. |
| `space-6` | 24 px | Padding kartu dan jarak antar bagian. |
| `space-8` | 32 px | Jarak antar bagian utama. |
| `space-10` | 40 px | Jarak bagian pada halaman. |
| `space-12` | 48 px | Jarak vertikal section besar. |
| `space-16` | 64 px | Pemisah section pada halaman beranda/landing. |

### 4.2 Radius sudut

| Token | Nilai | Penggunaan |
|---|---:|---|
| `radius-sm` | 6 px | Chip kecil dan elemen ringkas. |
| `radius-control` | 8 px | Tombol, input, select, dan kontrol formulir. |
| `radius-card` | 12 px | Kartu, panel, tabel dalam wadah, dan komponen utama. |
| `radius-lg` | 16 px | Panel besar, modal, dan area hero. |
| `radius-pill` | 999 px | Badge status, avatar, dan chip berbentuk kapsul. |

### 4.3 Border dan bayangan

- Gunakan border 1 px dengan warna `#DCE5EF` untuk kartu dan input.
- Bayangan harus halus dan hemat: cukup untuk memisahkan kartu dari latar, bukan membuat efek mengambang yang berlebihan.
- Hindari menggunakan bayangan tebal pada semua elemen.
- Gunakan pemisah garis pada tabel dan timeline daripada menumpuk terlalu banyak kartu.

### 4.4 Grid dan lebar konten

| Properti | Aturan |
|---|---|
| Lebar konten maksimum | 1.280 px untuk halaman desktop. |
| Padding mobile | 16 px di sisi kiri dan kanan. |
| Padding tablet | 24 px. |
| Padding desktop | 32 px. |
| Grid desktop | 12 kolom dengan gutter 24 px. |
| Grid tablet | 8 kolom dengan gutter 20 px. |
| Grid mobile | 4 kolom dengan gutter 16 px; sebagian besar konten tetap satu kolom. |
| Tinggi header | Sekitar 72 px desktop dan 64 px mobile. |
| Lebar sidebar operasional | Sekitar 248 px pada desktop. |

---

## 5. Gaya Komponen Dasar

Seluruh komponen harus dibuat khusus untuk LaporWarga. Komponen boleh dikembangkan menggunakan React, Tailwind, atau CSS, tetapi tidak mengambil template UI jadi.

### 5.1 Tombol

| Jenis | Tampilan | Penggunaan |
|---|---|---|
| Primary | Latar primary, teks putih, radius 8 px. | Aksi utama: Lapor Sekarang, Kirim Laporan, Verifikasi, Simpan. |
| Secondary | Latar putih, border, teks primary. | Aksi pendamping: Kembali, Lihat Detail, Batal. |
| Tertiary/Ghost | Tanpa latar, teks primary atau muted. | Aksi ringan: Lihat Semua, Tutup, Kembali ke daftar. |
| Danger | Latar merah, teks putih. | Tolak Laporan atau tindakan destruktif yang benar-benar diperlukan. |
| Icon Button | Tombol persegi dengan ikon dan tooltip/aria-label. | Salin tiket, tutup modal, opsi tambahan. |

**Ukuran tombol:**

- Small: tinggi 36 px, teks 14 px.
- Medium: tinggi 44 px, teks 14–16 px; ukuran standar.
- Large: tinggi 48 px, teks 16 px; CTA utama pada mobile.
- Target sentuh minimal 44 × 44 px untuk kontrol interaktif di perangkat sentuh.

**State tombol:** default, hover, focus-visible, pressed, disabled, dan loading. Saat loading, tampilkan spinner kecil dan label yang menjelaskan aksi, misalnya “Mengirim…”. Cegah pengiriman ganda selama proses berjalan.

### 5.2 Input dan kontrol formulir

- Tinggi kontrol standar 44–48 px.
- Label berada di atas input; helper text berada di bawah input.
- Border default `#DCE5EF`; focus menggunakan outline/ring primary yang jelas.
- Error menampilkan border merah, ikon bila sesuai, dan pesan spesifik di bawah kontrol.
- Input tanggal, dropdown, textarea, dan pencarian harus memiliki label yang terlihat.
- Pertahankan data yang sudah diisi ketika validasi gagal.

### 5.3 Kartu (Card)

- Latar putih, border 1 px, radius 12 px.
- Padding standar 16 px pada mobile dan 20–24 px pada desktop.
- Judul dan informasi penting di bagian atas; aksi sekunder di bagian bawah atau sisi kanan.
- Kartu statistik memakai angka besar, label singkat, dan ikon sederhana.
- Jangan membuat seluruh area dashboard menjadi kumpulan kartu tanpa hierarki. Gunakan variasi tabel, grafik, daftar, dan panel peta.

### 5.4 Badge status dan prioritas

- Bentuk kapsul dengan padding horizontal 10–12 px dan vertikal 4–6 px.
- Tampilkan label teks lengkap: “Diterima”, “Diverifikasi”, “Diproses”, “Selesai”, atau “Ditolak”.
- Tambahkan dot/ikon kecil jika membantu, tetapi jangan menghilangkan label teks.
- Prioritas menggunakan komponen berbeda agar tidak tertukar dengan status laporan.

### 5.5 Tabel dan daftar

- Header tabel memakai latar `#F8FAFC`, teks semibold 12–14 px.
- Baris memiliki tinggi minimum 52 px dan pemisah tipis.
- Informasi paling penting (nomor tiket, masalah, status, tanggal) mudah dipindai.
- Aksi per baris diletakkan konsisten di sisi kanan.
- Pada layar kecil, ubah tabel menjadi daftar kartu atau tampilan ringkas; jangan memaksa tabel lebar tanpa kebutuhan.

### 5.6 Peta dan penanda lokasi

- Peta digunakan sebagai alat pemilihan lokasi pada formulir dan ringkasan sebaran laporan pada dashboard.
- Gunakan pin/marker sederhana dengan warna status yang sama dengan badge status.
- Marker harus memiliki legenda; informasi tidak boleh bergantung pada warna saja.
- Pada halaman publik, tampilkan koordinat yang sudah dibulatkan atau area perkiraan. Jangan tampilkan titik presisi yang dapat mengungkap lokasi rumah pribadi.
- Pada wizard laporan, tampilkan instruksi cara memilih titik, tombol “Gunakan lokasi saya”, dan pesan jika izin lokasi ditolak.

### 5.7 Timeline status

- Gunakan timeline vertikal pada halaman detail tiket.
- Setiap peristiwa menampilkan status, waktu, catatan, serta peran/instansi yang memperbarui.
- Peristiwa terbaru dapat diberi penekanan visual yang wajar.
- Riwayat lama tetap terbaca dan tidak boleh tampak seperti dapat diedit.
- Jika status Selesai, tampilkan bukti penyelesaian pada bagian peristiwa terakhir.

### 5.8 Modal, dialog, toast, dan tooltip

- Modal hanya digunakan untuk keputusan yang membutuhkan fokus, seperti konfirmasi penolakan atau verifikasi.
- Dialog harus menjelaskan dampak tindakan dan menyediakan tombol pembatalan.
- Toast sukses/gagal tampil singkat, tidak menutupi tombol penting, dan tidak menjadi satu-satunya tempat menyampaikan error validasi.
- Tooltip hanya untuk ikon atau istilah yang belum jelas; jangan menjadikan tooltip satu-satunya sumber informasi penting.

---

## 6. Daftar Halaman dan Struktur Antarmuka

Halaman berikut diturunkan dari alur dan hak akses di PRD LaporWarga v1.2. Halaman yang memiliki panel operasional hanya dapat diakses oleh peran yang berwenang.

### 6.1 Halaman publik

| ID | Halaman | Elemen utama | Akses |
|---|---|---|---|
| PUB-01 | **Beranda** | Header, pengantar produk, CTA “Lapor Sekarang”, input “Lacak Tiket”, ringkasan statistik, laporan terbaru yang selesai, footer. | Pengunjung dan semua pengguna login. |
| PUB-02 | **Lacak Tiket** | Input nomor tiket, tombol cari, petunjuk format, hasil pencarian atau state tiket tidak ditemukan. | Publik tanpa login. |
| PUB-03 | **Detail Laporan** | Nomor tiket, status, kategori, ringkasan masalah, area lokasi, foto laporan, timeline status, jumlah dukungan, bukti penyelesaian bila Selesai. | Publik dengan data yang telah disaring. |
| PUB-04 | **Dashboard Publik** | Kartu statistik, peta sebaran, grafik kategori/status, ringkasan waktu penanganan, peringkat kinerja instansi, filter ringkas. | Publik tanpa login. |

### 6.2 Halaman Warga

| ID | Halaman | Elemen utama | Akses |
|---|---|---|---|
| WRG-01 | **Daftar Akun** | Nama, email, kata sandi, konfirmasi kata sandi, persetujuan aturan penggunaan. | Pengunjung. |
| WRG-02 | **Masuk** | Email, kata sandi, tombol masuk, validasi, akses daftar akun. | Semua akun terdaftar. |
| WRG-03 | **Buat Laporan — Wizard 3 Langkah** | Stepper, pilihan kategori, pemilih lokasi, daftar laporan serupa, detail laporan, unggah foto, pratinjau, pilihan identitas, ringkasan, tombol kirim. | Warga login. |
| WRG-04 | **Konfirmasi Laporan** | Pesan sukses, nomor tiket besar, tombol salin, tombol lacak tiket, ringkasan laporan. | Warga setelah berhasil mengirim. |
| WRG-05 | **Laporan Saya** | Daftar laporan milik Warga, pencarian/filter sederhana, kartu/tabel ringkas, badge status, akses detail. | Warga login. |

**Rincian Wizard Lapor:**

| Langkah | Konten | Kontrol utama | Kondisi validasi |
|---|---|---|---|
| 1 — Kategori & Lokasi | Kategori masalah, peta, alamat opsional, lokasi GPS, daftar laporan serupa. | Category Selector, Map Picker, tombol Gunakan lokasi saya, tombol Lanjut. | Kategori dan titik lokasi wajib diisi. |
| 2 — Detail & Foto | Judul, deskripsi, unggah foto 1–3 file, pratinjau foto. | Text Input, Textarea, Photo Uploader, tombol Kembali/Lanjut. | Judul, deskripsi, dan minimal satu foto wajib valid. |
| 3 — Tinjau & Kirim | Ringkasan kategori/lokasi/detail, pilihan nama ditampilkan atau disamarkan. | Privacy Choice, Summary Card, tombol Kirim Laporan. | Pengguna memeriksa ringkasan dan memilih preferensi identitas. |

### 6.3 Halaman Admin

| ID | Halaman | Elemen utama | Akses |
|---|---|---|---|
| ADM-01 | **Antrean Laporan** | Sidebar admin, ringkasan jumlah laporan, daftar laporan Diterima, filter status/kategori/tanggal, prioritas/dukungan, aksi buka detail. | Admin. |
| ADM-02 | **Detail & Verifikasi Laporan** | Informasi lengkap laporan, foto, peta, data pelapor sesuai hak akses, pilihan Verifikasi atau Tolak, form instansi/prioritas atau alasan. | Admin. |

Catatan: pengelolaan kategori, instansi, dan akun Petugas melalui CRUD antarmuka bukan bagian dari MVP. Data master disiapkan melalui seeder.

### 6.4 Halaman Petugas

| ID | Halaman | Elemen utama | Akses |
|---|---|---|---|
| OFF-01 | **Daftar Tugas** | Sidebar petugas, ringkasan tugas, daftar tugas instansi sendiri, prioritas, tenggat SLA, status, pencarian/filter ringkas. | Petugas. |
| OFF-02 | **Detail Tugas & Penyelesaian** | Detail laporan, lokasi, status terkini, catatan proses, form ubah ke Diproses, form penyelesaian, unggah foto bukti. | Petugas dari instansi yang ditugaskan. |

### 6.5 Halaman sistem

| ID | Halaman/state | Tujuan |
|---|---|---|
| SYS-01 | Akses ditolak (403) | Menjelaskan bahwa pengguna tidak memiliki izin untuk membuka halaman. |
| SYS-02 | Halaman tidak ditemukan (404) | Menjelaskan halaman/tiket tidak tersedia dan memberi jalan kembali. |
| SYS-03 | Gangguan layanan (500/umum) | Menampilkan pesan ramah tanpa membocorkan detail teknis. |
| SYS-04 | Halaman pemuatan awal | Menjaga konsistensi selama data sedang dimuat. |

---

## 7. Navigasi dan Tata Letak per Peran

### 7.1 Navigasi publik dan Warga

**Desktop:**

- Header horizontal dengan logo LaporWarga di kiri.
- Menu utama: Beranda, Lacak Tiket, Dashboard.
- Sisi kanan: Masuk/Daftar untuk pengunjung atau menu akun untuk Warga login.
- Tombol “Lapor Sekarang” menjadi CTA utama.

**Mobile:**

- Header ringkas dengan logo dan menu akun/hamburger.
- Akses “Lacak” dan “Dashboard” tetap tersedia di navigasi ringkas.
- Tombol “Lapor” menjadi aksi utama yang mudah dijangkau, berupa tombol lebar pada area bawah atau tombol mengambang yang tidak menutupi konten.
- Form dibuat satu kolom dan wizard menampilkan langkah aktif dengan jelas.

### 7.2 Navigasi Admin dan Petugas

**Desktop:**

- Sidebar kiri tetap dengan lebar sekitar 248 px.
- Header konten menampilkan judul halaman, breadcrumb bila diperlukan, dan profil pengguna.
- Area konten memakai lebar maksimum 1.280 px.

**Mobile/tablet:**

- Sidebar berubah menjadi drawer yang dibuka melalui tombol menu.
- Konten mengambil lebar layar penuh dengan padding sesuai breakpoint.
- Aksi utama ditempatkan dekat bagian atas atau bawah form, bukan tersembunyi di menu tambahan.

### 7.3 Pola navigasi

- Pertahankan posisi menu dan label di seluruh halaman pada peran yang sama.
- Gunakan breadcrumb pada halaman detail operasional bila membantu pengguna mengetahui konteks.
- Jangan menggunakan lebih dari dua tingkat submenu pada MVP.
- Hindari menu yang sama tampil dengan nama berbeda pada halaman yang berbeda.

---

## 8. Komponen Kustom yang Harus Dibangun

Daftar berikut adalah inventaris komponen untuk mockup dan implementasi. Nama dapat disesuaikan saat coding, tetapi fungsi dan konsistensi visual harus dipertahankan.

| Komponen | Fungsi | Variasi/state penting |
|---|---|---|
| `AppHeader` | Header publik dan Warga. | Desktop, mobile, menu terbuka, pengguna login/logout. |
| `AdminSidebar` | Navigasi area Admin. | Expanded, collapsed/drawer, menu aktif. |
| `OfficerSidebar` | Navigasi area Petugas. | Expanded, collapsed/drawer, menu aktif. |
| `PageHeader` | Judul, deskripsi singkat, breadcrumb, aksi halaman. | Dengan/tanpa breadcrumb, dengan/tanpa CTA. |
| `PrimaryButton` | Aksi utama. | Default, hover, focus, pressed, disabled, loading. |
| `SecondaryButton` | Aksi pendamping. | Default, hover, focus, disabled. |
| `IconButton` | Aksi ikon. | Default, hover, focus, disabled, tooltip/aria-label. |
| `FormField` | Pembungkus label, input, helper, dan error. | Default, focus, error, disabled. |
| `TextInput` | Input teks, email, kata sandi, tiket, dan pencarian. | Default, focus, filled, error, disabled. |
| `TextArea` | Deskripsi laporan dan catatan petugas. | Default, focus, error, counter karakter. |
| `SelectField` | Pilihan kategori, instansi, prioritas, dan filter. | Closed, open, selected, error, disabled. |
| `CategorySelector` | Pilih kategori masalah menggunakan kartu/ikon. | Default, selected, disabled. |
| `MapPicker` | Pilih titik lokasi laporan. | Loading, location selected, permission denied, map error. |
| `MapLegend` | Menjelaskan arti marker status di peta. | Status lengkap atau subset filter. |
| `PhotoUploader` | Unggah foto laporan dan bukti. | Empty, uploading, preview, invalid, upload error. |
| `PhotoPreview` | Menampilkan foto sebelum dikirim. | Thumbnail, remove, zoom/view. |
| `PrivacyChoice` | Pilihan tampilkan nama atau samarkan. | Selected public name, selected anonymous. |
| `TicketNumberPanel` | Menonjolkan nomor tiket dan aksi salin. | Copy ready, copied, copy error. |
| `StatusBadge` | Menampilkan status laporan. | Lima status resmi. |
| `PriorityBadge` | Menampilkan prioritas penanganan. | Rendah, Sedang, Tinggi. |
| `ReportCard` | Ringkasan laporan untuk list mobile/public. | Status, tanggal, kategori, dukungan, lokasi ringkas. |
| `ReportTable` | Antrean Admin/tugas Petugas desktop. | Loading, populated, empty, filter result. |
| `ReportTimeline` | Riwayat perubahan status. | Current, completed, rejected, empty history. |
| `SupportButton` | Mendukung laporan serupa. | Available, supported, disabled/self-report. |
| `StatCard` | Ringkasan angka dashboard. | Default, loading, zero, trend/description. |
| `DashboardChart` | Grafik per status/kategori/waktu. | Loading, populated, no data, error. |
| `PublicMap` | Peta laporan publik. | Loading, marker clusters, filtered, no result. |
| `FilterBar` | Filter pencarian dan dashboard. | Default, active filter, clear filter. |
| `EmptyState` | State ketika belum ada data. | Icon/illustration, title, description, optional CTA. |
| `ErrorState` | Pesan kegagalan dan jalan pemulihan. | Inline, page-level, network, not-found, permission. |
| `Skeleton` | Placeholder loading. | Card, table row, text block, map, timeline. |
| `Toast` | Feedback singkat setelah aksi. | Success, info, warning, error. |
| `ConfirmDialog` | Konfirmasi aksi penting. | Verify, reject, complete, cancel. |
| `Pagination` | Navigasi daftar panjang. | Default, current page, disabled prev/next. |
| `AvatarMenu` | Menu akun dan logout. | Open, closed. |

### 8.1 Aturan konsistensi komponen

- Setiap komponen memiliki satu fungsi utama dan nama aksi yang jelas.
- Komponen yang sama tidak boleh memiliki ukuran, radius, atau warna berbeda tanpa alasan konteks.
- Semua komponen interaktif harus memiliki focus state yang terlihat.
- Ikon tanpa label harus memiliki `aria-label` atau keterangan aksesibel.
- Komponen form wajib memiliki label, pesan validasi, dan status disabled/loading yang jelas.
- Komponen yang menampilkan data publik hanya menerima properti/data yang aman untuk publik; jangan menampilkan email atau ID internal.

---

## 9. Loading, Empty, Error, dan Success States

Setiap halaman yang mengambil data harus memiliki state yang dirancang, bukan hanya tampilan ketika data tersedia.

### 9.1 Loading state

| Konteks | Tampilan yang digunakan |
|---|---|
| Memuat halaman/dashboard | Skeleton untuk heading, kartu statistik, grafik, dan area peta. |
| Memuat daftar laporan/tugas | Skeleton baris tabel pada desktop atau skeleton ReportCard pada mobile. |
| Memuat detail tiket | Skeleton untuk nomor tiket, badge status, ringkasan, dan timeline. |
| Memuat peta | Placeholder peta dengan indikator loading dan teks “Memuat peta…”. |
| Mengirim laporan | Tombol berubah menjadi “Mengirim…” dan kontrol terkait dinonaktifkan sementara. |
| Mengunggah foto | Progress/indikator per file, nama file, dan opsi membatalkan bila masih memungkinkan. |

**Aturan:** gunakan skeleton untuk konten yang memiliki struktur tetap. Gunakan spinner hanya untuk aksi singkat. Jangan menutupi seluruh layar dengan spinner jika sebagian konten sudah bisa ditampilkan.

### 9.2 Empty state

Empty state harus menjelaskan keadaan, bukan menyalahkan pengguna. Gunakan ikon/ilustrasi sederhana buatan sendiri, judul singkat, deskripsi, dan CTA bila relevan.

| Konteks | Judul contoh | Pesan/CTA |
|---|---|---|
| Warga belum punya laporan | **Belum ada laporan** | “Laporan yang kamu buat akan muncul di sini.” CTA: “Buat Laporan”. |
| Antrean Admin kosong | **Tidak ada laporan baru** | “Semua laporan baru sudah diperiksa. Cek kembali nanti.” |
| Tugas Petugas kosong | **Belum ada tugas** | “Tugas baru dari instansimu akan muncul di sini.” |
| Tidak ada laporan serupa | **Tidak ditemukan laporan serupa** | “Kamu dapat melanjutkan membuat laporan baru.” CTA: “Lanjutkan”. |
| Hasil filter kosong | **Tidak ada hasil yang cocok** | “Coba ubah atau hapus beberapa filter.” CTA: “Reset Filter”. |
| Dashboard belum memiliki data | **Data belum tersedia** | “Statistik akan ditampilkan setelah laporan tersedia.” |

### 9.3 Error state

| Kondisi | Pesan contoh | Tindakan pemulihan |
|---|---|---|
| Nomor tiket tidak ditemukan | “Nomor tiket belum ditemukan. Periksa kembali penulisannya.” | Coba cari lagi atau kembali ke Beranda. |
| Koneksi gagal | “Koneksi terputus. Data belum berhasil dimuat.” | Tombol “Coba Lagi”. Pertahankan filter/input jika memungkinkan. |
| Lokasi tidak diizinkan | “Akses lokasi tidak diizinkan.” | Pilih titik secara manual pada peta. |
| Foto tidak valid | “Format atau ukuran foto belum sesuai. Gunakan JPG, PNG, atau WebP maksimal 5 MB per foto.” | Pilih foto lain tanpa menghapus data formulir. |
| Formulir tidak valid | Tampilkan pesan pada field terkait, misalnya “Deskripsi minimal 20 karakter.” | Fokus ke field pertama yang bermasalah. |
| Akses tidak berwenang | “Kamu tidak memiliki izin untuk membuka halaman ini.” | Kembali ke halaman sesuai peran. |
| Aksi gagal disimpan | “Perubahan belum tersimpan. Silakan coba kembali.” | Tombol “Coba Lagi”; jangan tampilkan status sukses. |
| Laporan tidak dapat diselesaikan | “Tambahkan minimal satu foto bukti dan catatan penyelesaian.” | Kembali ke form penyelesaian. |

**Aturan error:**

- Jelaskan apa yang gagal dan apa yang dapat dilakukan pengguna.
- Jangan tampilkan stack trace, query database, path server, token, atau informasi internal lainnya.
- Jangan menghapus isian formulir ketika terjadi kegagalan jaringan atau validasi.
- Pesan error penting tidak hanya ditampilkan melalui toast yang hilang otomatis.

### 9.4 Success state

| Konteks | Feedback |
|---|---|
| Laporan berhasil dikirim | Halaman konfirmasi dengan nomor tiket besar, tombol salin, dan tombol Lacak. |
| Tiket berhasil disalin | Toast “Nomor tiket berhasil disalin.” |
| Laporan berhasil didukung | Toast “Dukungan berhasil ditambahkan.” Jumlah dukungan diperbarui. |
| Laporan berhasil diverifikasi | Toast “Laporan berhasil diverifikasi dan ditugaskan.” |
| Laporan berhasil ditolak | Toast “Laporan ditolak dan alasan telah dicatat.” |
| Status berhasil diperbarui | Toast dengan status tujuan, disertai update timeline. |
| Laporan berhasil diselesaikan | Halaman/detail menampilkan status Selesai dan foto bukti. |

---

## 10. Standar Tata Letak Responsif

### 10.1 Breakpoint

| Device class | Lebar viewport | Pola utama |
|---|---:|---|
| Mobile | 360–767 px | Satu kolom, navigasi ringkas, CTA mudah dijangkau, formulir vertikal. |
| Tablet | 768–1023 px | Dua kolom bila konten mendukung, sidebar operasional berbentuk drawer/collapsible. |
| Desktop | ≥1024 px | Grid multi-kolom, header/sidebar penuh, tabel dan dashboard lebih luas. |

### 10.2 Aturan mobile

- Prioritaskan lebar minimum 360 px sesuai kebutuhan produk.
- Gunakan padding horizontal 16 px dan jarak antar section 24–32 px.
- Form wizard ditampilkan satu langkah pada satu waktu; jangan memadatkan seluruh langkah menjadi satu halaman panjang.
- Tombol utama sebaiknya lebar penuh pada form penting.
- Peta memiliki tinggi sekitar 240–280 px dan tetap menyediakan cara memilih titik secara manual.
- Tabel antrean berubah menjadi daftar kartu yang menonjolkan tiket, masalah, status, prioritas, dan aksi utama.
- Modal besar lebih baik ditampilkan sebagai bottom sheet atau halaman penuh bila ruang vertikal terbatas.
- Area sentuh tombol, tab, dan ikon minimal 44 × 44 px.
- Hindari horizontal scrolling untuk konten utama; hanya area peta/grafik kompleks yang boleh memiliki kontrol khusus.

### 10.3 Aturan tablet

- Gunakan padding horizontal 24 px.
- Gunakan dua kolom hanya jika kedua kolom tetap memiliki ruang baca yang cukup.
- Sidebar Admin/Petugas dapat dibuka sebagai drawer atau dibuat ringkas.
- Kartu statistik dapat disusun 2 kolom; daftar dan tabel tidak boleh terlalu padat.

### 10.4 Aturan desktop

- Gunakan kontainer terpusat dengan lebar maksimum 1.280 px.
- Gunakan padding horizontal 32 px.
- Dashboard publik dapat menempatkan peta sebagai area utama dan statistik/grafik pada grid di sekitarnya.
- Admin dan Petugas menggunakan sidebar sekitar 248 px dan konten utama yang fleksibel.
- Wizard laporan dapat menggunakan layout dua kolom: form utama dan panel ringkasan/petunjuk, selama tidak mengurangi fokus.
- Tabel dapat menampilkan lebih banyak kolom dibanding tampilan mobile, tetapi kolom sekunder tidak boleh mengalahkan informasi inti.

### 10.5 Responsivitas elemen utama

| Elemen | Mobile | Desktop |
|---|---|---|
| Header | Ringkas, menu drawer, CTA Lapor mudah ditemukan. | Header horizontal dengan navigasi lengkap. |
| Sidebar | Drawer/collapsible. | Sidebar tetap. |
| Dashboard statistik | 1–2 kolom. | 3–4 kolom sesuai ruang. |
| Peta | Lebar penuh, tinggi terbatas, kontrol sederhana. | Area peta lebih luas dengan panel statistik. |
| Tabel laporan | ReportCard/list. | Tabel dengan kolom terstruktur. |
| Form | Satu kolom, tombol lebar penuh. | Satu/two-column sesuai konteks. |
| Timeline | Vertikal dan ringkas. | Vertikal dengan detail metadata lebih lengkap. |
| Dialog | Bottom sheet atau hampir layar penuh. | Modal terpusat dengan lebar terbatas. |

---

## 11. Interaksi dan Motion

- Durasi transisi standar **150–200 ms**.
- Gunakan transisi ringan untuk hover, focus, expand/collapse, dan perubahan state.
- Hindari parallax, animasi dekoratif berat, auto-scrolling, atau efek yang memperlambat interaksi.
- Hormati preferensi `prefers-reduced-motion`; matikan atau sederhanakan animasi bagi pengguna yang memilih pengurangan gerak.
- Jangan membuat status sukses/gagal hanya bergantung pada animasi.
- Loading state harus memberi informasi bahwa proses sedang berjalan, bukan sekadar memutar animasi tanpa konteks.

---

## 12. Aksesibilitas dan Privasi dalam UI

### 12.1 Aksesibilitas

- Kontras teks normal minimal 4.5:1 dan teks besar minimal 3:1.
- Setiap input memiliki label yang terlihat dan terhubung secara semantik.
- Semua kontrol dapat dioperasikan dengan keyboard.
- Focus-visible harus tampak jelas dan tidak dihilangkan.
- Ikon aksi memiliki label aksesibel.
- Status dan prioritas selalu mempunyai teks pendamping.
- Error dikaitkan dengan field yang bermasalah dan dapat dibaca pembaca layar.
- Jangan menyampaikan informasi penting hanya melalui warna, posisi, atau animasi.

### 12.2 Privasi dalam tampilan

- Halaman publik tidak menampilkan email, user ID, atau informasi akun pelapor.
- Jika pelapor memilih penyamaran, tampilkan label **“Warga Anonim”** pada detail publik.
- Identitas asli hanya tampil pada area Admin yang berwenang dan area pribadi pelapor sendiri.
- Linimasa publik menampilkan peran dan instansi, bukan nama pribadi staf.
- Koordinat peta publik menggunakan lokasi perkiraan/koordinat yang dibulatkan sesuai aturan produk.
- Jangan menampilkan metadata EXIF atau informasi lokasi yang tertanam pada foto.
- Foto publik harus melalui pemeriksaan agar tidak membocorkan wajah atau data pribadi yang tidak relevan.

---

## 13. Aturan Konten dan Microcopy

Gunakan Bahasa Indonesia yang sederhana, langsung, dan tidak menyalahkan pengguna.

| Situasi | Gunakan | Hindari |
|---|---|---|
| CTA utama | “Lapor Sekarang” | “Submit” atau “Proceed”. |
| Cari tiket | “Masukkan nomor tiket” | “Input identifier”. |
| Verifikasi | “Verifikasi Laporan” | “Approve ticket”. |
| Penolakan | “Tolak Laporan” + kolom alasan | “Reject”. |
| Perubahan status | “Ubah ke Diproses” | “Update state”. |
| Penyelesaian | “Selesaikan Laporan” | “Close issue”. |
| Gagal memuat | “Data belum berhasil dimuat.” | “Unexpected error”. |
| Belum ada data | “Belum ada laporan.” | “No records found.” |

Gunakan istilah status resmi secara konsisten: **Diterima, Diverifikasi, Diproses, Selesai, Ditolak**. Jangan mengganti label status dengan istilah lain pada halaman berbeda.

---

## 14. Checklist Kesiapan Mockup Stitch AI

Saat design system ini diterjemahkan menjadi mockup di Stitch AI, pastikan:

- [ ] Mockup mengikuti palet warna dan tipografi dalam dokumen ini.
- [ ] UI dibuat sebagai desain orisinal LaporWarga, bukan meniru template dashboard jadi.
- [ ] Header publik berbeda dari sidebar operasional Admin/Petugas, tetapi memakai token visual yang sama.
- [ ] Halaman Beranda, Lacak Tiket, Detail Laporan, Dashboard Publik, Wizard Lapor, Konfirmasi, Laporan Saya, Antrean Admin, dan Tugas Petugas memiliki pola konsisten.
- [ ] Wizard Lapor mempertahankan urutan tiga langkah: Kategori & Lokasi → Detail & Foto → Tinjau & Kirim.
- [ ] Semua lima status laporan ditampilkan dengan label dan warna yang benar.
- [ ] Loading, empty, error, dan success state ikut dirancang.
- [ ] Tampilan mobile minimum 360 px dan desktop minimum 1024 px sama-sama diperiksa.
- [ ] Informasi pribadi dan koordinat presisi tidak bocor di tampilan publik.
- [ ] Tombol, input, tabel, kartu, timeline, peta, dan badge menggunakan komponen yang konsisten.

### 14.1 Urutan mockup yang disarankan

Untuk menjaga fokus pengerjaan, buat mockup berdasarkan urutan berikut:

1. **Public Home / Beranda** — menetapkan identitas visual dan navigasi global.
2. **Public Dashboard** — menetapkan pola kartu statistik, grafik, filter, dan peta.
3. **Wizard Lapor** — menetapkan pola formulir dan komponen lokasi/foto.
4. **Ticket Detail & Confirmation** — menetapkan ticket panel, status badge, timeline, dan bukti selesai.
5. **Admin Queue & Verification** — menetapkan tabel, filter, dialog, dan form penugasan.
6. **Officer Tasks & Completion** — menetapkan daftar tugas, prioritas, update status, dan uploader bukti.
7. **Mobile responsive pass** — memastikan seluruh alur utama nyaman di layar ponsel.

---

## 15. Hubungan dengan Dokumen Proyek

Dokumen ini harus dibaca bersama:

- **PRD LaporWarga v1.2** — sumber kebenaran untuk masalah produk, aktor, hak akses, MVP, alur pengguna, validasi, status, dan privasi.
- **Dokumen Desain Terpadu LaporWarga v1.1** — referensi awal untuk token warna, tipografi, prinsip UI/UX, struktur halaman, dan komponen.
- **Rulebook Web Application TECHCOMFEST 2027** — acuan orisinalitas, larangan template, keamanan data, serta penilaian UI/UX dan kinerja.

Jika terjadi perbedaan, keputusan produk dan hak akses mengikuti PRD versi terbaru. Dokumen Design System mengatur cara keputusan tersebut ditampilkan secara visual; dokumen ini tidak menambahkan fitur produk baru.

---

**Akhir dokumen — Design System LaporWarga v1.0**
