# PRD — LaporWarga

**Product Requirements Document: Produk dan Aturan Bisnis**  
**Kompetisi:** TECHCOMFEST 2027 — Web Application Competition  
**Sub-tema:** Smart Governance & Public Service  
**Kontribusi SDG:** SDG 16 — Peace, Justice, and Strong Institutions  
**Versi:** 1.2 — Final untuk pengembangan MVP  
**Tanggal:** 11 Desember 2026  
**Tagline:** *Lapor, Pantau, Tuntas.*

---

## 1. Ringkasan Produk

**LaporWarga** adalah aplikasi web untuk melaporkan dan memantau aduan terkait fasilitas serta layanan publik, seperti jalan rusak, lampu jalan mati, tumpukan sampah, dan drainase tersumbat.

Warga mengirim laporan dengan kategori, deskripsi, foto, serta titik lokasi. Setelah laporan berhasil dikirim, sistem menerbitkan nomor tiket unik yang dapat digunakan untuk melacak perkembangan laporan tanpa harus masuk ke akun. Setiap perubahan status disimpan sebagai riwayat permanen (*append-only*), sedangkan laporan yang dinyatakan selesai wajib memiliki foto bukti penyelesaian.

LaporWarga berupaya mengubah proses pengaduan yang sebelumnya sulit dipantau menjadi proses yang lebih terstruktur, transparan, dan dapat dipertanggungjawabkan. Publik dapat melihat informasi penanganan dan statistik agregat, sementara identitas pribadi pelapor tetap dilindungi sesuai pilihan privasinya.

### 1.1 Janji utama produk

1. **Setiap laporan memiliki nomor tiket** yang dapat dilacak tanpa login.
2. **Setiap perubahan status memiliki riwayat permanen** yang tidak dapat diubah atau dihapus melalui aplikasi.
3. **Setiap laporan berstatus Selesai harus memiliki bukti foto** agar penyelesaiannya dapat diperiksa.

### 1.2 Batas penggunaan produk

LaporWarga pada kompetisi ini merupakan **prototipe aplikasi web dengan data simulasi**. Aplikasi tidak mewakili instansi pemerintah tertentu dan tidak terhubung langsung dengan sistem pengaduan pemerintah yang sudah beroperasi. Data contoh yang ditampilkan untuk kebutuhan demonstrasi harus diberi keterangan sebagai data simulasi.

---

## 2. Masalah Nyata yang Diselesaikan

### 2.1 Gambaran masalah

LaporWarga berangkat dari lima permasalahan dalam proses pengaduan fasilitas publik:

| No. | Masalah | Dampak bagi warga | Dampak bagi instansi |
|---|---|---|---|
| 1 | Aduan disampaikan melalui berbagai kanal, seperti pesan instan, media sosial, atau datang langsung, tanpa tanda terima yang seragam. | Warga tidak yakin apakah aduan telah diterima. | Laporan berisiko tercecer atau sulit dihimpun. |
| 2 | Status dan riwayat penanganan tidak mudah dipantau. | Warga tidak mengetahui perkembangan laporannya dan dapat mengulang pengaduan. | Petugas menerima pertanyaan berulang tentang status laporan. |
| 3 | Masalah yang sama dilaporkan berkali-kali. | Warga tidak mengetahui bahwa masalah tersebut sudah pernah dilaporkan. | Instansi perlu menyaring laporan serupa sebelum menentukan prioritas. |
| 4 | Penyelesaian laporan tidak selalu disertai bukti yang dapat diperiksa. | Warga kesulitan memastikan masalah benar-benar telah ditangani. | Hasil penanganan lebih sulit dipertanggungjawabkan. |
| 5 | Informasi kinerja penanganan tidak disajikan secara terbuka. | Publik memiliki keterbatasan untuk memantau hasil pengaduan. | Instansi tidak memiliki ringkasan kinerja yang mudah dievaluasi publik. |

### 2.2 Akar masalah

Akar masalah yang ingin ditangani adalah **kurangnya akuntabilitas proses pengaduan yang dapat dilihat dan diperiksa**. Pengaduan tidak cukup hanya diterima melalui formulir; pelapor juga membutuhkan tanda terima, informasi perkembangan, dan bukti penyelesaian. Pada saat yang sama, petugas membutuhkan antrean laporan yang terstruktur dan publik membutuhkan informasi kinerja dalam bentuk yang mudah dipahami.

### 2.3 Pernyataan masalah

> Warga yang melaporkan kerusakan fasilitas publik membutuhkan cara yang mudah untuk memastikan laporan diterima, diproses, dan diselesaikan. Petugas membutuhkan daftar laporan yang terstruktur agar dapat menentukan tindak lanjut, sedangkan publik membutuhkan informasi yang dapat diperiksa untuk memantau akuntabilitas penanganan.

### 2.4 Solusi yang ditawarkan

LaporWarga menyediakan satu alur pengaduan yang mencakup pembuatan laporan, penerbitan tiket, verifikasi, penugasan kepada instansi, pembaruan status oleh petugas, bukti penyelesaian, serta pemantauan publik melalui halaman pelacakan dan dashboard.

### 2.5 Pembeda utama

| Aspek | Pengaduan tanpa pelacakan terpusat | LaporWarga |
|---|---|---|
| Tanda terima | Tidak selalu tersedia atau seragam. | Setiap laporan memperoleh nomor tiket unik. |
| Pemantauan | Pelapor perlu menanyakan perkembangan melalui kanal lain. | Tiket dapat dilacak tanpa login melalui linimasa status. |
| Riwayat | Perubahan status sulit ditelusuri. | Riwayat perubahan dicatat permanen. |
| Bukti penyelesaian | Bukti tidak selalu menjadi syarat penutupan laporan. | Foto bukti wajib sebelum status menjadi Selesai. |
| Laporan serupa | Laporan yang sama dapat menumpuk. | Sistem menampilkan laporan serupa dan menyediakan fitur Dukung. |
| Pengawasan publik | Informasi kinerja tidak tersaji dalam satu tampilan. | Dashboard menyajikan peta dan statistik agregat penanganan. |

---

## 3. Sub-Tema Kompetisi dan Kaitan dengan SDG

### 3.1 Sub-tema yang dipilih

**Sub-Tema 1 — Smart Governance & Public Service**  
*Web Innovation for Efficient and Transparent Public Services.*

Sub-tema ini berfokus pada inovasi web yang memperkuat transparansi, akuntabilitas, dan efisiensi pelayanan publik. LaporWarga sesuai dengan sub-tema tersebut karena menyediakan pelacakan pengaduan, riwayat penanganan, bukti penyelesaian, dan informasi kinerja yang dapat diakses publik.

### 3.2 Kaitan dengan SDG 16

**SDG 16 — Peace, Justice, and Strong Institutions.** LaporWarga mendukung tujuan ini pada tingkat kontribusi produk, bukan mengklaim bahwa aplikasi secara langsung telah mencapai target SDG.

| Target SDG 16 | Kontribusi LaporWarga |
|---|---|
| **16.6 — Mengembangkan lembaga yang efektif, akuntabel, dan transparan.** | Riwayat status, bukti penyelesaian, dan statistik kinerja membantu membuat proses penanganan lebih terukur dan dapat diperiksa. |
| **16.7 — Memastikan pengambilan keputusan yang responsif, inklusif, partisipatif, dan representatif.** | Warga dapat menyampaikan masalah dan mendukung laporan serupa sehingga kebutuhan yang dirasakan masyarakat dapat terlihat dalam antrean laporan. |
| **16.10 — Menjamin akses publik terhadap informasi.** | Masyarakat dapat melacak tiket dan melihat dashboard publik tanpa harus membuat akun. |

### 3.3 Pemetaan sub-tema ke fitur

| Fokus | Fitur produk |
|---|---|
| Transparansi | Pelacakan tiket tanpa login, linimasa status, dan dashboard publik. |
| Akuntabilitas | Log perubahan permanen, identitas peran dan instansi pada riwayat, serta foto bukti penyelesaian. |
| Efisiensi | Antrean laporan, deteksi laporan serupa, dukungan warga, prioritas, SLA, dan penugasan ke instansi. |

---

## 4. Tujuan Produk dan Metrik Keberhasilan

Metrik berikut merupakan **target desain dan pengujian MVP**. Angka yang ditampilkan dari data seeder hanya menggambarkan skenario simulasi, bukan kinerja instansi pemerintah yang sebenarnya.

| Tujuan | Metrik | Target MVP |
|---|---|---|
| Memberikan kepastian kepada pelapor. | Persentase laporan yang memiliki tiket dan riwayat status. | 100% laporan yang berhasil dibuat. |
| Menjaga transparansi penyelesaian. | Persentase laporan berstatus Selesai yang memiliki foto bukti. | 100%. |
| Mendukung verifikasi tepat waktu. | Waktu dari Diterima ke Diverifikasi. | Target SLA maksimal 1 × 24 jam. |
| Menekan pengulangan laporan. | Jumlah laporan serupa yang diarahkan ke fitur Dukung. | Dapat dihitung dan ditampilkan pada dashboard. |
| Mempermudah pelaporan. | Waktu pengguna baru menyelesaikan formulir laporan. | Kurang dari 2 menit pada uji skenario. |
| Memperluas akses informasi. | Dashboard dan pelacakan tiket dapat dibuka tanpa login. | Tersedia untuk publik. |

---

## 5. Peran Pengguna dan Hak Akses

LaporWarga memiliki **tiga peran pengguna utama**: Warga, Petugas, dan Admin. Pengunjung tanpa login bukan peran operasional tersendiri, melainkan akses baca terbatas ke halaman publik.

### 5.1 Peran utama

| Peran | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Warga** | Pengguna yang memiliki akun dan menyampaikan laporan terkait fasilitas atau layanan publik. | Membuat laporan dengan mudah, memperoleh tiket, memantau perkembangan, dan mengendalikan tampilan identitasnya. |
| **Petugas** | Pengguna yang mewakili instansi pelaksana untuk menangani laporan yang ditugaskan kepada instansinya. | Melihat daftar tugas, memperbarui status, dan mengunggah bukti penyelesaian. |
| **Admin** | Operator atau verifikator yang mengelola antrean pengaduan. | Memeriksa validitas laporan, menolak laporan yang tidak sesuai, menetapkan prioritas, dan menugaskan laporan ke instansi. |

### 5.2 Akses publik tanpa login

Pengunjung dapat membuka beranda, dashboard publik, halaman pelacakan tiket, serta detail laporan yang memang disediakan untuk konsumsi publik. Pengunjung tidak dapat membuat laporan, mendukung laporan, atau mengakses panel operasional.

### 5.3 Matriks hak akses

| Aktivitas | Pengunjung | Warga | Petugas | Admin |
|---|:---:|:---:|:---:|:---:|
| Melihat beranda dan dashboard publik | ✅ | ✅ | ✅ | ✅ |
| Melacak tiket dan membaca linimasa publik | ✅ | ✅ | ✅ | ✅ |
| Registrasi akun Warga | ✅ | — | — | — |
| Membuat laporan baru | — | ✅ | — | — |
| Melihat daftar laporan milik sendiri | — | ✅ | — | — |
| Melihat detail laporan untuk verifikasi dan moderasi | — | — | — | ✅ |
| Mendukung laporan milik pengguna lain | — | ✅ | — | — |
| Memilih nama ditampilkan atau disamarkan | — | ✅ | — | — |
| Melihat identitas asli pelapor yang disamarkan | — | Milik sendiri saja | — | ✅ |
| Melihat antrean seluruh laporan untuk verifikasi | — | — | — | ✅ |
| Memverifikasi atau menolak laporan | — | — | — | ✅ |
| Menentukan prioritas dan instansi tujuan | — | — | — | ✅ |
| Melihat tugas yang ditugaskan ke instansinya | — | — | ✅ | ✅ |
| Mengubah status menjadi Diproses | — | — | ✅ | — |
| Mengubah status menjadi Selesai dan mengunggah bukti | — | — | ✅ | — |
| Mengakses akun Petugas dan data master yang disiapkan untuk operasional | — | — | — | ✅* |
| Mengubah atau menghapus log status | — | — | — | — |

`✅` = diizinkan; `—` = tidak diizinkan.  
`*` Untuk MVP kompetisi, akun Petugas dan data master disiapkan melalui data awal (*seeder*). Antarmuka CRUD pengelolaan data master tidak termasuk MVP.

### 5.4 Batas hak akses penting

- Warga hanya dapat mengubah preferensi tampilan identitas untuk laporannya sendiri dan melihat data pribadi miliknya.
- Petugas hanya dapat melihat dan memperbarui laporan yang ditugaskan kepada instansinya.
- Admin dapat melihat identitas pelapor untuk kebutuhan verifikasi dan moderasi.
- Identitas pribadi staf tidak ditampilkan pada linimasa publik; yang ditampilkan adalah peran dan instansi.
- Tidak ada peran yang dapat mengubah atau menghapus log status melalui aplikasi.

---

## 6. Batas Ruang Lingkup Produk

### 6.1 MVP — wajib dikerjakan

MVP adalah versi minimum yang harus berfungsi pada saat pengumpulan karya. Seluruh fitur di bawah ini harus dapat diuji melalui aplikasi yang sudah di-hosting.

| ID | Fitur MVP | Pengguna | Kriteria penerimaan |
|---|---|---|---|
| M01 | Registrasi Warga, login, logout, dan pembatasan akses berdasarkan peran. | Warga, Petugas, Admin | Pengguna hanya dapat membuka dan menjalankan fungsi sesuai hak aksesnya. Akun Petugas dan Admin disiapkan untuk demo. |
| M02 | Formulir laporan berisi kategori, judul, deskripsi, 1–3 foto, serta titik lokasi pada peta atau lokasi perangkat. | Warga | Laporan tervalidasi dan tersimpan; formulir menampilkan pesan yang jelas jika ada data tidak valid. |
| M03 | Penerbitan nomor tiket unik dan halaman konfirmasi. | Warga | Tiket mengikuti format `LW-YYYYMMDD-XXXX`, ditampilkan setelah laporan berhasil disimpan, dan tidak digunakan ulang. |
| M04 | Pelacakan tiket tanpa login dan halaman detail laporan. | Publik | Tiket valid menampilkan detail publik dan linimasa; tiket tidak valid menampilkan pesan yang mudah dipahami. |
| M05 | Alur status laporan dan log perubahan permanen (*append-only*). | Semua melalui hak akses masing-masing | Perubahan yang tidak sesuai alur ditolak dan setiap transisi sah menghasilkan satu catatan log. |
| M06 | Panel Admin untuk memeriksa antrean, memverifikasi, menolak dengan alasan, memilih prioritas, dan menugaskan instansi. | Admin | Admin dapat menyelesaikan alur verifikasi atau penolakan sesuai aturan bisnis. |
| M07 | Panel Petugas untuk melihat tugas instansinya, mengubah status menjadi Diproses, dan menyelesaikan laporan dengan foto bukti. | Petugas | Laporan tidak dapat diubah oleh petugas dari instansi lain; status Selesai ditolak jika bukti atau catatan tidak tersedia. |
| M08 | Dashboard publik berupa peta sebaran dan statistik laporan. | Publik | Dashboard dapat dibuka tanpa login serta tidak menampilkan data pribadi atau koordinat presisi. |
| M09 | Pendeteksian laporan serupa dan fitur Dukung. | Warga | Sistem menawarkan laporan sejenis sebelum laporan baru dikirim; satu pengguna hanya dapat mendukung laporan yang sama satu kali. |
| M10 | Pilihan menampilkan nama atau menyamarkan identitas pelapor. | Warga | Pilihan privasi diterapkan pada halaman dan respons data publik. |
| M11 | Data simulasi, kategori, instansi, dan akun demo. | Tim/penguji | Aplikasi terisi data contoh yang konsisten untuk pengujian serta video demo dan diberi label data simulasi. |
| M12 | Antarmuka responsif untuk ponsel dan desktop. | Semua | Alur utama tetap dapat digunakan pada lebar layar mulai 360 px. |

### 6.2 Out of Scope — tidak dikerjakan pada MVP kompetisi

Fitur berikut tidak termasuk ruang lingkup versi yang dikumpulkan. Fitur-fitur ini tidak boleh menghambat penyelesaian dan pengujian fitur MVP.

| Fitur di luar ruang lingkup | Alasan |
|---|---|
| Aplikasi mobile native Android/iOS. | Kompetisi berfokus pada aplikasi web. |
| Integrasi langsung dengan sistem pemerintah atau layanan pengaduan eksternal. | Membutuhkan izin, akses, dan koordinasi yang tidak tersedia pada pengembangan MVP. |
| Pembayaran, donasi, transaksi, atau fitur komersial. | Tidak relevan dengan tujuan produk dan perlu menghindari unsur promosi. |
| Chat atau komentar real-time antar pengguna. | Menambah kebutuhan moderasi dan bukan inti akuntabilitas pelaporan. |
| Push notification, WebSocket, dan notifikasi real-time. | Menambah kompleksitas yang tidak diperlukan untuk alur utama. |
| Klasifikasi, rekomendasi, atau prediksi laporan menggunakan AI/ML. | Tidak diperlukan untuk membuktikan solusi utama. |
| Verifikasi identitas dengan NIK atau foto e-KTP. | Menghindari pengumpulan data pribadi sensitif yang tidak diperlukan. |
| Pengiriman laporan tanpa akun secara anonim penuh. | MVP menggunakan akun Warga dengan pilihan penyamaran identitas pada tampilan publik. |
| Manajemen anggaran, pengadaan, armada, dan penjadwalan kerja instansi. | Berada di luar fokus pelaporan dan pelacakan aduan. |
| Dukungan multi-bahasa. | MVP menggunakan Bahasa Indonesia. |
| CRUD kategori, instansi, dan akun Petugas melalui panel Admin. | Data master dan akun demo disiapkan melalui *seeder*. |
| Penggabungan permanen laporan duplikat oleh Admin. | MVP hanya mendeteksi laporan serupa dan menawarkan fitur Dukung. |
| Penilaian kepuasan, notifikasi email, ekspor CSV, dan mode gelap. | Fitur tambahan yang tidak diperlukan untuk alur inti MVP. |
| Filter dashboard tingkat lanjut. | MVP menampilkan ringkasan statistik utama dan peta sebaran. |

---

## 7. Alur Pengguna Utama

### Skenario 1 — Warga membuat laporan dan menerima tiket

**Aktor:** Warga.  
**Prasyarat:** Warga sudah memiliki akun dan login.

1. Warga memilih menu **Lapor Sekarang**.
2. Warga memilih kategori masalah, misalnya jalan rusak.
3. Warga menentukan lokasi melalui peta atau menggunakan lokasi perangkat. Sistem menyimpan titik koordinat dan alamat jika tersedia.
4. Sistem mencari laporan aktif dengan kategori sama dalam radius 50 meter dan rentang 30 hari terakhir, lalu menampilkan hingga lima laporan serupa.
5. Jika masalah yang sama sudah dilaporkan, Warga dapat memilih **Dukung**. Jika tidak sesuai, Warga melanjutkan pembuatan laporan baru. Warga tetap boleh membuat laporan baru meskipun sistem menemukan laporan serupa.
6. Warga mengisi judul dan deskripsi, kemudian mengunggah 1–3 foto kondisi fasilitas.
7. Warga memilih apakah namanya ditampilkan atau disamarkan pada halaman publik.
8. Warga mengirim laporan. Sistem memvalidasi data, menyimpan laporan, membuat nomor tiket, dan mencatat status awal **Diterima**.
9. Sistem menampilkan halaman konfirmasi berisi nomor tiket dan akses untuk melacak laporan.

**Hasil:** laporan baru tersimpan dengan status Diterima dan nomor tiket unik, atau dukungan berhasil dicatat pada laporan yang sudah ada.

**Kondisi alternatif:** sistem menolak data atau foto yang tidak memenuhi validasi, membatasi laporan jika pengguna sudah mencapai 10 laporan baru dalam sehari, dan mempertahankan isian formulir agar pengguna dapat memperbaikinya.

### Skenario 2 — Admin memverifikasi atau menolak laporan

**Aktor:** Admin.  
**Prasyarat:** Terdapat laporan berstatus Diterima.

1. Admin membuka panel dan melihat antrean laporan yang perlu diperiksa.
2. Admin membuka salah satu laporan untuk memeriksa kategori, deskripsi, foto, lokasi, jumlah dukungan, serta identitas pelapor.
3. Jika laporan valid, Admin memilih **Verifikasi**, kemudian memilih instansi tujuan dan prioritas Rendah, Sedang, atau Tinggi.
4. Sistem mengubah status menjadi **Diverifikasi**, mencatat pelaku dan waktu pada log, serta menghitung tenggat SLA berdasarkan prioritas.
5. Jika laporan tidak memenuhi ketentuan, Admin memilih **Tolak**, menuliskan alasan, lalu menyimpan keputusan.
6. Sistem mengubah status menjadi **Ditolak** dan menampilkan alasan penolakan pada riwayat yang dapat dibaca pelapor.

**Hasil:** laporan valid diteruskan ke instansi yang ditugaskan, atau laporan yang tidak valid ditolak dengan alasan yang tercatat.

### Skenario 3 — Petugas memproses dan menyelesaikan laporan

**Aktor:** Petugas.  
**Prasyarat:** Laporan berstatus Diverifikasi dan ditugaskan ke instansi Petugas.

1. Petugas login dan membuka daftar tugas instansinya.
2. Petugas memilih laporan dan membaca detail serta prioritasnya.
3. Petugas memulai penanganan dengan mengubah status menjadi **Diproses** serta mengisi catatan.
4. Setelah masalah ditangani, Petugas memilih **Selesaikan**.
5. Sistem meminta catatan penyelesaian dan minimal satu foto bukti hasil penanganan.
6. Petugas mengunggah bukti dan menyimpan penyelesaian.
7. Sistem mengubah status menjadi **Selesai**, menyimpan bukti, dan menambahkan catatan baru pada linimasa.

**Hasil:** laporan berstatus Selesai dengan catatan dan foto bukti yang dapat diperiksa publik.

**Kondisi alternatif:** sistem menolak penyelesaian jika Petugas tidak memiliki akses ke instansi yang ditugaskan atau tidak mengunggah foto bukti dan catatan wajib.

### Skenario 4 — Pengunjung melacak laporan tanpa login

**Aktor:** Pengunjung atau Warga.  
**Prasyarat:** Pengunjung memiliki nomor tiket.

1. Pengunjung membuka menu **Lacak Laporan**.
2. Pengunjung memasukkan nomor tiket.
3. Sistem memvalidasi format dan mencari tiket tersebut.
4. Jika tiket ditemukan, sistem menampilkan informasi publik laporan, status terkini, serta linimasa perubahan status yang memuat peran, instansi, waktu, dan catatan.
5. Jika laporan telah berstatus Selesai, sistem turut menampilkan foto bukti penyelesaian.

**Hasil:** Pengunjung mengetahui perkembangan laporan tanpa perlu membuat akun.

**Kondisi alternatif:** jika tiket tidak ditemukan, sistem menampilkan pesan bahwa nomor tiket tidak tersedia dan meminta pengguna memeriksa kembali penulisannya.

### Skenario 5 — Publik memantau penanganan melalui dashboard

**Aktor:** Pengunjung atau Warga.  
**Prasyarat:** Data laporan tersedia pada sistem.

1. Pengunjung membuka **Dashboard Publik**.
2. Sistem menampilkan peta sebaran laporan dan ringkasan jumlah laporan berdasarkan status serta kategori.
3. Sistem menampilkan rata-rata waktu penanganan dan ringkasan kinerja instansi.
4. Pengunjung memilih penanda pada peta untuk melihat ringkasan laporan publik.
5. Pengunjung dapat membuka detail laporan atau melacak tiket terkait.

**Hasil:** publik memperoleh gambaran agregat mengenai laporan dan penanganannya tanpa mengakses data pribadi pelapor.

---

## 8. Aturan Bisnis Kunci

### 8.1 Aturan akun dan autentikasi

| ID | Aturan |
|---|---|
| BR-01 | Pendaftaran mandiri hanya membuat akun dengan peran Warga. Akun Admin dan Petugas disiapkan oleh Admin atau melalui data awal MVP. |
| BR-02 | Nama wajib diisi dengan panjang 3–60 karakter. |
| BR-03 | Email wajib menggunakan format valid dan harus unik untuk setiap akun. |
| BR-04 | Kata sandi wajib memiliki minimal 8 karakter dan disimpan dalam bentuk hash, bukan teks asli. |
| BR-05 | Pengguna hanya dapat mengakses fungsi sesuai perannya. Petugas dibatasi pada laporan yang ditugaskan ke instansinya. |
| BR-06 | Percobaan login dibatasi maksimal 5 kali per menit per alamat IP untuk mengurangi penyalahgunaan. |

### 8.2 Validasi pembuatan laporan

| Data | Aturan |
|---|---|
| Kategori | Wajib dipilih dari kategori yang aktif. |
| Judul | Wajib, 10–100 karakter. |
| Deskripsi | Wajib, 20–1.000 karakter. |
| Lokasi | Wajib berupa koordinat yang valid dan berada dalam wilayah Indonesia. Titik dapat dipilih di peta atau melalui lokasi perangkat. |
| Alamat | Opsional, maksimal 200 karakter. |
| Foto laporan | Wajib 1–3 file. Format yang diterima JPG, PNG, atau WebP; ukuran maksimal 5 MB per file sebelum kompresi. |
| Pilihan identitas publik | Wajib dipilih: tampilkan nama atau samarkan identitas. |
| Frekuensi pelaporan | Maksimal 10 laporan baru per akun Warga per hari. |

### 8.3 Nomor tiket

1. Sistem membuat nomor tiket secara otomatis setelah laporan berhasil disimpan.
2. Format tiket adalah `LW-YYYYMMDD-XXXX`, dengan tanggal pembuatan dan empat karakter unik.
3. Nomor tiket harus unik, tidak dapat diedit oleh pengguna, dan tidak digunakan ulang.
4. Tiket menjadi cara utama untuk membuka halaman pelacakan publik; keberadaan tiket tidak memberikan hak untuk melihat data pribadi pelapor.

### 8.4 Laporan serupa dan dukungan

1. Sebelum laporan baru dikirim, sistem mencari laporan **aktif** dengan kategori sama yang berada dalam radius 50 meter dan dibuat dalam 30 hari terakhir.
2. Untuk MVP, laporan aktif adalah laporan yang statusnya Diterima, Diverifikasi, atau Diproses; laporan berstatus Selesai atau Ditolak tidak ditawarkan sebagai laporan aktif.
3. Sistem menampilkan hingga lima laporan serupa yang paling dekat.
4. Penemuan laporan serupa tidak memblokir pembuatan laporan baru. Warga tetap dapat melanjutkan apabila laporan yang ditampilkan tidak menggambarkan masalah yang sama.
5. Warga yang login dapat mendukung laporan milik pengguna lain satu kali untuk setiap laporan.
6. Warga tidak dapat mendukung laporannya sendiri dan Pengunjung tanpa login tidak dapat memberikan dukungan.
7. Jumlah dukungan dapat menjadi salah satu dasar pengurutan antrean Admin, tetapi tidak mengubah status laporan secara otomatis.

### 8.5 Alur status dan kewenangan perubahan

Alur status yang sah:

```text
Diterima → Diverifikasi → Diproses → Selesai
    └→ Ditolak
```

| Transisi | Pihak yang berwenang | Syarat |
|---|---|---|
| Laporan dibuat → Diterima | Sistem | Data laporan lolos validasi dan berhasil disimpan. |
| Diterima → Diverifikasi | Admin | Instansi tujuan dan prioritas wajib dipilih. |
| Diterima → Ditolak | Admin | Alasan penolakan wajib diisi. |
| Diverifikasi → Diproses | Petugas instansi yang ditugaskan | Petugas mengisi catatan mulai penanganan. |
| Diproses → Selesai | Petugas instansi yang ditugaskan | Catatan penyelesaian dan minimal satu foto bukti wajib tersedia. |

Aturan tambahan:

- Status tidak boleh mundur atau melompat melewati tahapan.
- Ditolak hanya dapat menjadi keputusan dari status Diterima.
- Selesai dan Ditolak merupakan status akhir; tidak ada transisi lanjutan pada MVP.
- Setiap perubahan status harus menghasilkan satu catatan riwayat yang memuat status sebelumnya, status baru, pelaku, waktu, dan catatan.
- Catatan riwayat bersifat *append-only*: tidak dapat diedit atau dihapus oleh Warga, Petugas, maupun Admin melalui aplikasi.
- Status yang tampil pada ringkasan laporan harus sesuai dengan catatan status terakhir.

### 8.6 Prioritas dan SLA

1. Saat memverifikasi laporan, Admin wajib menetapkan prioritas **Tinggi**, **Sedang**, atau **Rendah**.
2. Target waktu verifikasi adalah maksimal 1 × 24 jam sejak laporan berstatus Diterima.
3. Tenggat penanganan dihitung sejak laporan berstatus Diverifikasi:
   - Tinggi: 3 hari.
   - Sedang: 7 hari.
   - Rendah: 14 hari.
4. Sistem menyimpan tenggat sesuai prioritas dan menandai laporan yang melewati target sebagai terlambat.
5. Penandaan terlambat tidak mengubah status laporan secara otomatis.
6. Nilai SLA merupakan target desain untuk prototipe. Nilai tersebut bukan janji waktu penyelesaian instansi pemerintah nyata.

### 8.7 Aturan privasi dan tampilan publik

1. Warga harus menentukan apakah nama akan ditampilkan atau disamarkan pada informasi publik ketika membuat laporan.
2. Jika Warga memilih penyamaran, nama pada halaman publik ditampilkan sebagai **“Warga Anonim”**.
3. Identitas asli pelapor hanya dapat dilihat oleh pelapor yang bersangkutan dan Admin. Petugas tidak memperoleh akses ke identitas asli pelapor melalui panel tugas.
4. Email, kata sandi, ID akun internal, dan data autentikasi tidak boleh ditampilkan pada halaman maupun respons data publik.
5. Jika Warga memilih menampilkan nama, hanya nama tampilan yang boleh dipublikasikan; data akun lain tetap privat.
6. Metadata lokasi pada foto, termasuk EXIF, harus dibuang saat proses unggah. Lokasi laporan berasal dari titik yang dipilih pengguna, bukan dari metadata foto.
7. Koordinat yang dikirim ke tampilan publik harus dibulatkan agar tidak menunjukkan lokasi rumah pribadi secara presisi.
8. Pada linimasa publik, pelaku perubahan status ditampilkan berdasarkan peran dan instansi, bukan nama pribadi staf.
9. Data pribadi yang dikumpulkan dibatasi pada kebutuhan akun, yaitu nama, email, dan kata sandi.
10. Dashboard publik hanya menampilkan data agregat dan informasi laporan yang telah ditentukan aman untuk ditampilkan.

### 8.8 Moderasi dan pencegahan penyalahgunaan

1. Laporan tidak boleh mengandung unsur SARA, pornografi, promosi, atau konten yang melanggar hukum.
2. Aturan konten ditampilkan pada halaman pelaporan sebelum Warga mengirim laporan.
3. Admin berwenang menolak laporan yang tidak sesuai dan wajib memberikan alasan yang dapat dibaca pelapor.
4. Foto laporan dan foto bukti harus relevan dengan fasilitas atau kondisi yang dilaporkan.
5. Foto yang menampilkan wajah atau data pribadi orang secara jelas dapat ditolak oleh Admin untuk melindungi privasi.
6. Batas 10 laporan baru per akun per hari diterapkan untuk mengurangi spam.

---

## 9. Prinsip Produk dan Batas Keputusan

1. **Transparan, tetapi tetap menjaga privasi.** Informasi status dan kinerja dapat diakses publik, sedangkan data pribadi dibatasi berdasarkan hak akses.
2. **Bukti sebelum klaim selesai.** Status Selesai tidak boleh diberikan tanpa foto bukti dan catatan penyelesaian.
3. **Riwayat tidak dihapus.** Koreksi operasional tidak dilakukan dengan mengubah catatan lama; riwayat status harus tetap dapat ditelusuri.
4. **Sederhana untuk warga.** Formulir laporan dibuat singkat, responsif, dan dapat digunakan melalui ponsel.
5. **Data demo tidak boleh disajikan sebagai data nyata.** Seluruh data simulasi harus diberi label yang jelas.
6. **Fokus pada alur inti.** Fitur di luar MVP tidak dikerjakan sebelum alur laporan dari pembuatan hingga penyelesaian terbukti berjalan stabil.

---

## 10. Kepatuhan terhadap Rulebook TECHCOMFEST 2027

| Ketentuan rulebook | Komitmen produk dan tim |
|---|---|
| Karya harus orisinal dan belum pernah dipublikasikan atau diikutsertakan pada lomba sejenis. | Pengembangan LaporWarga untuk kompetisi dilakukan sebagai karya tim sendiri dan menggunakan repositori proyek yang disiapkan untuk karya ini. |
| Tidak diperbolehkan menggunakan template atau website builder. | Antarmuka dan komponen visual dirancang serta dibangun sendiri; tidak menggunakan template aplikasi siap pakai atau website builder. |
| Tidak boleh mengandung unsur SARA, pornografi, promosi, atau pelanggaran hukum. | Produk tidak memuat materi tersebut dan menyediakan aturan konten serta moderasi laporan. |
| Aset visual disediakan oleh peserta. | Logo dan aset visual disiapkan tim; aset pihak ketiga hanya digunakan jika lisensinya mengizinkan. |
| AI diperbolehkan dengan tanggung jawab keamanan data dan pemahaman kode. | Tim harus meninjau, memahami, menguji, dan mampu menjelaskan kode yang dibantu AI serta menjaga keamanan data pengguna. |
| Hasil karya wajib menyertakan video demo, tautan web yang di-hosting, dan tautan repository GitHub. | Tim menyiapkan ketiga tautan tersebut dan memastikan dapat diakses oleh panitia serta juri. Repositori dibuat dalam satu monorepo jika frontend dan backend berada dalam satu proyek. |

---

## 11. Definisi Selesai (Definition of Done) MVP

MVP LaporWarga dinyatakan siap dikumpulkan apabila seluruh kondisi berikut terpenuhi:

- [ ] Warga dapat mendaftar, login, dan logout.
- [ ] Hak akses Warga, Petugas, dan Admin berjalan sesuai matriks.
- [ ] Warga dapat membuat laporan dengan kategori, judul, deskripsi, foto, dan lokasi.
- [ ] Sistem menerbitkan nomor tiket unik setelah laporan berhasil dibuat.
- [ ] Pengunjung dapat melacak tiket tanpa login.
- [ ] Linimasa status tampil dan setiap perubahan tercatat secara permanen.
- [ ] Admin dapat memverifikasi atau menolak laporan dengan alasan yang diwajibkan.
- [ ] Admin dapat menentukan prioritas dan instansi tujuan.
- [ ] Petugas hanya dapat mengerjakan laporan instansinya dan dapat mengubah status sesuai alur.
- [ ] Status Selesai mensyaratkan foto bukti dan catatan penyelesaian.
- [ ] Dashboard publik menampilkan peta dan statistik tanpa membocorkan data pribadi.
- [ ] Deteksi laporan serupa, fitur Dukung, serta pilihan penyamaran identitas berfungsi.
- [ ] Data simulasi dan akun demo tersedia dan diberi label.
- [ ] Tampilan dapat digunakan pada ponsel dan desktop, termasuk lebar minimum 360 px.
- [ ] Aplikasi ter-hosting dan dapat diakses publik; repository GitHub dan video demo siap diserahkan.
