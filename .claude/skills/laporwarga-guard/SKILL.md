---
name: laporwarga-guard
description: Gunakan saat meninjau API Route Handlers, Service Layer, Prisma queries, dan audit keamanan/privasi LaporWarga.
---

## Checklist Audit Wajib
1. **RBAC & Scoping:** Setiap route `/api/admin/*` memanggil `requireRole(['admin'])`; `/api/petugas/*` memanggil `requireRole(['petugas'])` dan memverifikasi `laporan.instansiId === session.instansiId`.
2. **Serializer Publik:** Semua data publik lewat `serializePublicLaporan`. Verifikasi nol kemunculan `email`, `userId`, `passwordHash`, nama staf, dan koordinat mentah (>3 desimal).
3. **Append-Only:** Pastikan tidak ada `prisma.statusLog.update` atau `.delete` di seluruh codebase.
4. **Foto & Validasi:** Semua unggahan foto melewati validasi MIME/ukuran (maks 5MB) dan re-encode `sharp` (hapus EXIF) sebelum ke Supabase Storage.
5. **Nol Tombol Mati:** Pastikan tidak ada ikon notifikasi, ekspor CSV, chat, atau menu CRUD master data yang tidak berfungsi.