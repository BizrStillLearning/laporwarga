---
name: laporwarga-ui
description: Gunakan setiap kali membuat atau memodifikasi halaman, layout, atau komponen UI LaporWarga agar konsisten dengan Design System dan bebas AI slop.
---

## Aturan Anti-AI-Slop LaporWarga
1. **Hierarki Nyata, Bukan Kartu Seragam:** Jangan jadikan seluruh halaman kumpulan kartu berukuran sama. Padukan strip metrik ringkas, tabel bergaris tipis (`#DCE5EF`), peta, dan timeline vertikal.
2. **Permukaan Tenang:** Latar halaman `#F5F8FC`, kartu `#FFFFFF` dengan `border border-[#DCE5EF] rounded-xl` dan bayangan sangat tipis (`shadow-[0_1px_2px_rgba(15,27,45,0.04)]`). Dilarang pakai `shadow-xl`, gradient mencolok, atau blob latar.
3. **Ikonografi Tunggal:** Hanya pakai `lucide-react` dengan `strokeWidth={1.75}`. Jangan pernah pakai emoji di tombol, badge, atau empty state.
4. **Badge Status (Warna + Teks Wajib):**
    - `Diterima`: bg `#F1F5F9` text `#475569` dot `#64748B`
    - `Diverifikasi`: bg `#EFF6FF` text `#1D4ED8` dot `#2F6FDE`
    - `Diproses`: bg `#FFF7ED` text `#854D0E` dot `#C77D0A`
    - `Selesai`: bg `#ECFDF3` text `#166534` dot `#1B8A5A`
    - `Ditolak`: bg `#FEF2F2` text `#991B1B` dot `#C23B3B`
5. **Komponen Ringkas:** Gabungkan varian ke komponen reusable (`Button` dengan variant `primary|secondary|ghost|danger`, `OperationalSidebar` dinamis untuk Admin/Petugas).
6. **Responsif 360px:** Tabel desktop WAJIB berubah jadi daftar `ReportCard` di `< md`. Form 1 kolom di mobile dengan tombol aksi lebar penuh (`min-h-[44px]`).
7. **State Lengkap:** Setiap halaman data wajib punya `Skeleton` (loading), `EmptyState` ramah (tanpa menyalahkan user), dan `ErrorState` dengan tombol pemulihan.